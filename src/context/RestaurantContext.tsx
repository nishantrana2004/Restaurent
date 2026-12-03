"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  DEFAULT_MENU,
  DEFAULT_ORDERS,
  DEFAULT_RESERVATIONS,
  DEFAULT_SETTINGS,
  DEFAULT_TABLES,
} from "@/lib/seedData";
import type {
  MenuItem,
  Order,
  OrderItem,
  OrderStatus,
  Reservation,
  RestaurantSettings,
  RestaurantTable,
  TableStatus,
} from "@/lib/types";

const STORAGE_KEY = "zaika_darbar_frontend_v1";

interface StoreState {
  settings: RestaurantSettings;
  tables: RestaurantTable[];
  menu: MenuItem[];
  orders: Order[];
  reservations: Reservation[];
}

interface PlaceOrderInput {
  tableId: string;
  customerName?: string;
  notes?: string;
  items: OrderItem[];
}

interface RestaurantContextValue extends StoreState {
  hydrated: boolean;
  placeOrder: (input: PlaceOrderInput) => Order;
  updateOrderStatus: (orderId: number, status: OrderStatus) => void;
  settleTableBill: (
    tableId: string,
    paymentMethod: string,
    discountPercent: number
  ) => void;
  updateTableStatus: (tableId: string, status: TableStatus) => void;
  addTable: (table: Omit<RestaurantTable, "status">) => void;
  deleteTable: (tableId: string) => void;
  addMenuItem: (item: Omit<MenuItem, "id">) => void;
  updateMenuItem: (id: number, patch: Partial<MenuItem>) => void;
  deleteMenuItem: (id: number) => void;
  addReservation: (
    res: Omit<Reservation, "id" | "status" | "table_id" | "created_at">
  ) => Reservation;
  updateReservation: (id: number, patch: Partial<Reservation>) => void;
  deleteReservation: (id: number) => void;
  updateSettings: (patch: Partial<RestaurantSettings>) => void;
  resetDemoData: () => void;
}

const initialState: StoreState = {
  settings: DEFAULT_SETTINGS,
  tables: DEFAULT_TABLES,
  menu: DEFAULT_MENU,
  orders: DEFAULT_ORDERS,
  reservations: DEFAULT_RESERVATIONS,
};

const RestaurantContext = createContext<RestaurantContextValue | null>(null);

export function RestaurantProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [state, setState] = useState<StoreState>(initialState);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<StoreState>;
        setState({
          settings: parsed.settings ?? DEFAULT_SETTINGS,
          tables: parsed.tables ?? DEFAULT_TABLES,
          menu: parsed.menu ?? DEFAULT_MENU,
          orders: parsed.orders ?? DEFAULT_ORDERS,
          reservations: parsed.reservations ?? DEFAULT_RESERVATIONS,
        });
      }
    } catch {
      // Ignore corrupt localStorage and fall back to seed
    }
    setHydrated(true);

    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          setState(JSON.parse(e.newValue));
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const commit = (updater: (prev: StoreState) => StoreState) => {
    setState((prev) => {
      const next = updater(prev);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore quota errors
      }
      return next;
    });
  };

  const placeOrder = ({
    tableId,
    customerName = "",
    notes = "",
    items,
  }: PlaceOrderInput): Order => {
    const nextId =
      state.orders.reduce((max, o) => Math.max(max, o.id), 0) + 1;
    const subtotal =
      Math.round(
        items.reduce((sum, it) => sum + it.price * it.quantity, 0) * 100
      ) / 100;
    const gstAmount =
      Math.round(((subtotal * state.settings.gstPercent) / 100) * 100) / 100;
    const total = Math.round((subtotal + gstAmount) * 100) / 100;

    const hasExistingUnpaid = state.orders.some(
      (o) =>
        o.table_id === tableId &&
        o.payment_status === "unpaid" &&
        o.status !== "cancelled"
    );

    const newOrder: Order = {
      id: nextId,
      order_code: `KOT-${1000 + nextId}`,
      table_id: tableId,
      customer_name: customerName.trim(),
      order_type: tableId === "TAKEAWAY" ? "takeaway" : "dine-in",
      status: "pending",
      notes: notes.trim(),
      subtotal,
      gst_amount: gstAmount,
      discount: 0,
      total,
      payment_status: "unpaid",
      payment_method: "",
      created_at: new Date().toISOString(),
      is_addon: hasExistingUnpaid,
      items,
    };

    commit((prev) => ({
      ...prev,
      orders: [newOrder, ...prev.orders],
      tables:
        tableId === "TAKEAWAY"
          ? prev.tables
          : prev.tables.map((t) =>
              t.id === tableId ? { ...t, status: "occupied" } : t
            ),
    }));

    return newOrder;
  };

  const updateOrderStatus = (orderId: number, status: OrderStatus) => {
    commit((prev) => {
      const target = prev.orders.find((o) => o.id === orderId);
      const nextOrders = prev.orders.map((o) =>
        o.id === orderId ? { ...o, status } : o
      );

      let nextTables = prev.tables;
      if (target && status === "cancelled" && target.table_id !== "TAKEAWAY") {
        const stillActive = nextOrders.some(
          (o) =>
            o.table_id === target.table_id &&
            o.payment_status === "unpaid" &&
            o.status !== "cancelled"
        );
        if (!stillActive) {
          nextTables = prev.tables.map((t) =>
            t.id === target.table_id ? { ...t, status: "available" } : t
          );
        }
      }

      return { ...prev, orders: nextOrders, tables: nextTables };
    });
  };

  const settleTableBill = (
    tableId: string,
    paymentMethod: string,
    discountPercent: number
  ) => {
    const safeDiscount = Math.max(0, Math.min(100, discountPercent));
    commit((prev) => {
      const nextOrders = prev.orders.map((o) => {
        if (
          o.table_id === tableId &&
          o.payment_status === "unpaid" &&
          o.status !== "cancelled"
        ) {
          const discountAmt =
            Math.round(((o.subtotal * safeDiscount) / 100) * 100) / 100;
          const taxable = Math.max(0, o.subtotal - discountAmt);
          const gstAmt =
            Math.round(((taxable * prev.settings.gstPercent) / 100) * 100) /
            100;
          const total = Math.round((taxable + gstAmt) * 100) / 100;
          return {
            ...o,
            discount: discountAmt,
            gst_amount: gstAmt,
            total,
            payment_status: "paid" as const,
            payment_method: paymentMethod,
            status:
              o.status === "pending" ||
              o.status === "preparing" ||
              o.status === "ready"
                ? ("served" as const)
                : o.status,
          };
        }
        return o;
      });

      const nextTables = prev.tables.map((t) =>
        t.id === tableId ? { ...t, status: "available" as const } : t
      );

      return { ...prev, orders: nextOrders, tables: nextTables };
    });
  };

  const updateTableStatus = (tableId: string, status: TableStatus) => {
    commit((prev) => ({
      ...prev,
      tables: prev.tables.map((t) =>
        t.id === tableId ? { ...t, status } : t
      ),
    }));
  };

  const addTable = (table: Omit<RestaurantTable, "status">) => {
    commit((prev) => ({
      ...prev,
      tables: [...prev.tables, { ...table, status: "available" }],
    }));
  };

  const deleteTable = (tableId: string) => {
    commit((prev) => ({
      ...prev,
      tables: prev.tables.filter((t) => t.id !== tableId),
    }));
  };

  const addMenuItem = (item: Omit<MenuItem, "id">) => {
    commit((prev) => {
      const nextId = prev.menu.reduce((m, x) => Math.max(m, x.id), 0) + 1;
      return {
        ...prev,
        menu: [...prev.menu, { ...item, id: nextId }],
      };
    });
  };

  const updateMenuItem = (id: number, patch: Partial<MenuItem>) => {
    commit((prev) => ({
      ...prev,
      menu: prev.menu.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    }));
  };

  const deleteMenuItem = (id: number) => {
    commit((prev) => ({
      ...prev,
      menu: prev.menu.filter((m) => m.id !== id),
    }));
  };

  const addReservation = (
    res: Omit<Reservation, "id" | "status" | "table_id" | "created_at">
  ): Reservation => {
    const nextId =
      state.reservations.reduce((m, r) => Math.max(m, r.id), 0) + 1;
    const created: Reservation = {
      ...res,
      id: nextId,
      table_id: "",
      status: "pending",
      created_at: new Date().toISOString(),
    };
    commit((prev) => ({
      ...prev,
      reservations: [created, ...prev.reservations],
    }));
    return created;
  };

  const updateReservation = (id: number, patch: Partial<Reservation>) => {
    commit((prev) => {
      const nextRes = prev.reservations.map((r) =>
        r.id === id ? { ...r, ...patch } : r
      );
      const updated = nextRes.find((r) => r.id === id);
      let nextTables = prev.tables;
      if (updated && updated.table_id) {
        if (updated.status === "confirmed") {
          nextTables = prev.tables.map((t) =>
            t.id === updated.table_id ? { ...t, status: "reserved" } : t
          );
        } else if (updated.status === "seated") {
          nextTables = prev.tables.map((t) =>
            t.id === updated.table_id ? { ...t, status: "occupied" } : t
          );
        }
      }
      return { ...prev, reservations: nextRes, tables: nextTables };
    });
  };

  const deleteReservation = (id: number) => {
    commit((prev) => ({
      ...prev,
      reservations: prev.reservations.filter((r) => r.id !== id),
    }));
  };

  const updateSettings = (patch: Partial<RestaurantSettings>) => {
    commit((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const resetDemoData = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setState(initialState);
  };

  return (
    <RestaurantContext.Provider
      value={{
        ...state,
        hydrated,
        placeOrder,
        updateOrderStatus,
        settleTableBill,
        updateTableStatus,
        addTable,
        deleteTable,
        addMenuItem,
        updateMenuItem,
        deleteMenuItem,
        addReservation,
        updateReservation,
        deleteReservation,
        updateSettings,
        resetDemoData,
      }}
    >
      {children}
    </RestaurantContext.Provider>
  );
}

export function useRestaurant() {
  const ctx = useContext(RestaurantContext);
  if (!ctx) {
    throw new Error("useRestaurant must be used inside RestaurantProvider");
  }
  return ctx;
}
