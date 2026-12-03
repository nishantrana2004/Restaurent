"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  DEFAULT_CUSTOMERS,
  DEFAULT_MENU,
  DEFAULT_ORDERS,
  DEFAULT_RESERVATIONS,
  DEFAULT_SETTINGS,
  DEFAULT_TABLES,
} from "@/lib/seedData";
import type {
  CustomerUser,
  MenuItem,
  Order,
  OrderItem,
  OrderStatus,
  Reservation,
  RestaurantSettings,
  RestaurantTable,
  TableStatus,
} from "@/lib/types";
import { checkStrongPassword, isValidEmail } from "@/lib/validation";

const STORAGE_KEY = "apni_mehfil_frontend_v1";
const LEGACY_STORAGE_KEY = "zaika_darbar_frontend_v1";

interface DraftOrder {
  tableId: string;
  items: Record<number, number>;
  notes: string;
  customerName: string;
}

interface StoreState {
  settings: RestaurantSettings;
  tables: RestaurantTable[];
  menu: MenuItem[];
  orders: Order[];
  reservations: Reservation[];
  customers: CustomerUser[];
  currentCustomer: CustomerUser | null;
  draftOrder: DraftOrder | null;
}

interface PlaceOrderInput {
  tableId: string;
  customerName?: string;
  customerPhone?: string;
  notes?: string;
  items: OrderItem[];
}

interface AuthResult {
  ok: boolean;
  error?: string;
  customer?: CustomerUser;
}

interface RestaurantContextValue extends StoreState {
  hydrated: boolean;
  registerCustomer: (input: {
    name: string;
    phone: string;
    email: string;
    password: string;
  }) => AuthResult;
  loginCustomer: (phone: string, password: string) => AuthResult;
  updateCustomerProfile: (input: {
    name: string;
    phone: string;
    email: string;
    newPassword?: string;
  }) => AuthResult;
  logoutCustomer: () => void;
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
  setDraftOrder: (draft: DraftOrder | null) => void;
  resetDemoData: () => void;
}

const initialState: StoreState = {
  settings: DEFAULT_SETTINGS,
  tables: DEFAULT_TABLES,
  menu: DEFAULT_MENU,
  orders: DEFAULT_ORDERS,
  reservations: DEFAULT_RESERVATIONS,
  customers: DEFAULT_CUSTOMERS,
  currentCustomer: null,
  draftOrder: null,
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
      const saved =
        localStorage.getItem(STORAGE_KEY) ||
        localStorage.getItem(LEGACY_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<StoreState>;
        const loadedSettings = parsed.settings ?? DEFAULT_SETTINGS;
        const migratedSettings =
          loadedSettings.restaurantName === "Zaika Darbar"
            ? {
                ...loadedSettings,
                restaurantName: DEFAULT_SETTINGS.restaurantName,
                tagline: DEFAULT_SETTINGS.tagline,
              }
            : loadedSettings;
        const loadedCustomers = (parsed.customers ?? DEFAULT_CUSTOMERS).map(
          (c) =>
            c.phone === "9876543210" && c.password === "1234"
              ? { ...c, password: "Apni@123" }
              : c
        );
        setState({
          settings: migratedSettings,
          tables: parsed.tables ?? DEFAULT_TABLES,
          menu: parsed.menu ?? DEFAULT_MENU,
          orders: parsed.orders ?? DEFAULT_ORDERS,
          reservations: parsed.reservations ?? DEFAULT_RESERVATIONS,
          customers: loadedCustomers,
          currentCustomer: parsed.currentCustomer ?? null,
          draftOrder: parsed.draftOrder ?? null,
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

  const registerCustomer = ({
    name,
    phone,
    email,
    password,
  }: {
    name: string;
    phone: string;
    email: string;
    password: string;
  }): AuthResult => {
    const cleanName = name.trim();
    const cleanPhone = phone.replace(/\s+/g, "").trim();
    const cleanEmail = email.trim();
    const cleanPass = password.trim();

    if (!cleanName) {
      return { ok: false, error: "Full Name bharna zaroori hai." };
    }
    if (!/^\d{10}$/.test(cleanPhone)) {
      return {
        ok: false,
        error: "Valid 10-digit Mobile Number bharna zaroori hai.",
      };
    }
    if (!cleanEmail || !isValidEmail(cleanEmail)) {
      return { ok: false, error: "Valid Email address bharna zaroori hai." };
    }

    const passCheck = checkStrongPassword(cleanPass);
    if (!passCheck.isValid) {
      return { ok: false, error: passCheck.error };
    }

    const phoneExists = state.customers.some((c) => c.phone === cleanPhone);
    if (phoneExists) {
      return {
        ok: false,
        error: "This mobile number is already registered. Please Login.",
      };
    }

    const emailExists = state.customers.some(
      (c) => (c.email || "").toLowerCase() === cleanEmail.toLowerCase()
    );
    if (emailExists) {
      return {
        ok: false,
        error: "This email address is already registered. Please Login.",
      };
    }

    const nextId =
      state.customers.reduce((max, c) => Math.max(max, c.id), 0) + 1;
    const created: CustomerUser = {
      id: nextId,
      name: cleanName,
      phone: cleanPhone,
      email: cleanEmail,
      password: cleanPass,
      created_at: new Date().toISOString(),
    };

    commit((prev) => ({
      ...prev,
      customers: [...prev.customers, created],
      currentCustomer: created,
    }));

    return { ok: true, customer: created };
  };

  const loginCustomer = (identifier: string, password: string): AuthResult => {
    const cleanInput = identifier.trim();
    const cleanPhone = cleanInput.replace(/\s+/g, "");
    const cleanEmail = cleanInput.toLowerCase();
    const cleanPass = password.trim();

    const found = state.customers.find(
      (c) =>
        (c.phone === cleanPhone ||
          (c.email && c.email.toLowerCase() === cleanEmail)) &&
        c.password === cleanPass
    );
    if (!found) {
      return {
        ok: false,
        error: "Invalid mobile number / email or password.",
      };
    }
    commit((prev) => ({
      ...prev,
      currentCustomer: found,
    }));
    return { ok: true, customer: found };
  };

  const logoutCustomer = () => {
    commit((prev) => ({
      ...prev,
      currentCustomer: null,
    }));
  };

  const updateCustomerProfile = ({
    name,
    phone,
    email,
    newPassword,
  }: {
    name: string;
    phone: string;
    email: string;
    newPassword?: string;
  }): AuthResult => {
    if (!state.currentCustomer) {
      return { ok: false, error: "Please login first." };
    }
    const cleanName = name.trim();
    const cleanPhone = phone.replace(/\s+/g, "").trim();
    const cleanEmail = email.trim();

    if (!cleanName) {
      return { ok: false, error: "Full Name bharna zaroori hai." };
    }
    if (!/^\d{10}$/.test(cleanPhone)) {
      return {
        ok: false,
        error: "Valid 10-digit Mobile Number bharna zaroori hai.",
      };
    }
    if (!cleanEmail || !isValidEmail(cleanEmail)) {
      return { ok: false, error: "Valid Email address bharna zaroori hai." };
    }

    const phoneConflict = state.customers.some(
      (c) => c.id !== state.currentCustomer!.id && c.phone === cleanPhone
    );
    if (phoneConflict) {
      return {
        ok: false,
        error: "This mobile number is already used by another account.",
      };
    }

    const emailConflict = state.customers.some(
      (c) =>
        c.id !== state.currentCustomer!.id &&
        (c.email || "").toLowerCase() === cleanEmail.toLowerCase()
    );
    if (emailConflict) {
      return {
        ok: false,
        error: "This email is already used by another account.",
      };
    }

    let finalPassword = state.currentCustomer.password;
    if (newPassword !== undefined && newPassword.trim() !== "") {
      const check = checkStrongPassword(newPassword.trim());
      if (!check.isValid) {
        return { ok: false, error: check.error };
      }
      finalPassword = newPassword.trim();
    }

    const updatedUser: CustomerUser = {
      ...state.currentCustomer,
      name: cleanName,
      phone: cleanPhone,
      email: cleanEmail,
      password: finalPassword,
    };

    commit((prev) => ({
      ...prev,
      currentCustomer: updatedUser,
      customers: prev.customers.map((c) =>
        c.id === updatedUser.id ? updatedUser : c
      ),
    }));

    return { ok: true, customer: updatedUser };
  };

  const placeOrder = ({
    tableId,
    customerName = "",
    customerPhone = "",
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
      customer_id: state.currentCustomer?.id,
      customer_name: customerName.trim() || state.currentCustomer?.name || "",
      customer_phone:
        customerPhone.trim() || state.currentCustomer?.phone || "",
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

  const setDraftOrder = (draft: DraftOrder | null) => {
    commit((prev) => ({
      ...prev,
      draftOrder: draft,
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
        registerCustomer,
        loginCustomer,
        updateCustomerProfile,
        logoutCustomer,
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
        setDraftOrder,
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
