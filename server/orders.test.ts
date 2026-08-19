import { beforeEach, describe, expect, it, vi } from "vitest";

const { createOrderMock, listOrdersMock, updateOrderStatusMock } = vi.hoisted(() => ({
  createOrderMock: vi.fn(),
  listOrdersMock: vi.fn(),
  updateOrderStatusMock: vi.fn(),
}));

vi.mock("./db", () => ({
  createOrder: createOrderMock,
  listOrders: listOrdersMock,
  updateOrderStatus: updateOrderStatusMock,
}));

import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

const baseInput = {
  orderNumber: "PD-2026-ABC123",
  customerName: "Client Pandore",
  customerEmail: "",
  customerPhone: "+223 75 00 00 00",
  deliveryAddress: "Kalaban Coura ACI, Bamako",
  deliverySlot: "9h - 13h",
  items: [{ id: "freshFish", name: "Silure frais (kg)", price: 2500, quantity: 1 }],
  subtotal: 2500,
  deliveryFee: 2000,
  total: 4500,
};

function context(role: "admin" | "user" = "user"): TrpcContext {
  return {
    user: { id: 1, openId: "owner", name: "Gaoussou DIAKITE", email: "owner@example.com", loginMethod: "manus", role, createdAt: new Date(), updatedAt: new Date(), lastSignedIn: new Date() },
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("orders router", () => {
  beforeEach(() => vi.clearAllMocks());

  it("enregistre une commande publique avec les articles sérialisés", async () => {
    createOrderMock.mockResolvedValue(undefined);
    const result = await appRouter.createCaller(context()).orders.create(baseInput);
    expect(result).toEqual({ success: true, orderNumber: baseInput.orderNumber });
    expect(createOrderMock).toHaveBeenCalledWith(expect.objectContaining({ orderNumber: baseInput.orderNumber, items: JSON.stringify(baseInput.items) }));
  });

  it("réserve la liste et le changement de statut aux administrateurs", async () => {
    await expect(appRouter.createCaller(context("user")).orders.list()).rejects.toMatchObject({ code: "FORBIDDEN" });
    listOrdersMock.mockResolvedValue([{ ...baseInput, id: 7, status: "received", createdAt: new Date(), updatedAt: new Date(), items: JSON.stringify(baseInput.items) }]);
    updateOrderStatusMock.mockResolvedValue({ success: true });
    const caller = appRouter.createCaller(context("admin"));
    const rows = await caller.orders.list();
    expect(rows[0]?.items).toEqual(baseInput.items);
    await caller.orders.updateStatus({ id: 7, status: "preparing" });
    expect(updateOrderStatusMock).toHaveBeenCalledWith(7, "preparing");
  });
});

