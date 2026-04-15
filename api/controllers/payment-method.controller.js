const prisma = require("../config/db");

const paymentMethodController = {
  // ══════════════════════════════════════════
  // GET ALL ACTIVE (User / Public)
  // GET /payment-methods
  // Returns only isActive: true methods
  // ══════════════════════════════════════════
  getActive: async (req, res) => {
    try {
      const methods = await prisma.paymentMethod.findMany({
        where: { isActive: true },
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          name: true,
          type: true,
          accountNumber: true,
          description: true,
          isActive: true,
          createdAt: true,
        },
      });

      res.status(200).json({ data: methods });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // ══════════════════════════════════════════
  // GET ALL (ADMIN | CAHSIER — includes inactive)
  // GET /payment-methods/all
  // ══════════════════════════════════════════
  getAll: async (req, res) => {
    try {
      const methods = await prisma.paymentMethod.findMany({
        orderBy: { createdAt: "asc" },
      });

      res.status(200).json({ data: methods });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // ══════════════════════════════════════════
  // GET ONE BY ID (ADMIN | CAHSIER)
  // GET /payment-methods/:id
  // ══════════════════════════════════════════
  getById: async (req, res) => {
    try {
      const { id } = req.params;

      const method = await prisma.paymentMethod.findUnique({
        where: { id },
      });

      if (!method) {
        return res.status(404).json({ error: "Payment method not found" });
      }

      res.status(200).json({ data: method });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // ══════════════════════════════════════════
  // CREATE (ADMIN | CAHSIER)
  // POST /payment-methods
  // Body: { name, type, accountNumber?, description?, isActive? }
  // ══════════════════════════════════════════
  create: async (req, res) => {
    try {
      const { name, type, accountNumber, description, isActive } = req.body;

      // Validation
      if (!name || !name.trim()) {
        return res.status(400).json({ error: "name is required" });
      }

      const validTypes = [
        "VODAFONE_CASH",
        "ORANGE_CASH",
        "ETISALAT_CASH",
        "INSTAPAY",
        "OTHER",
      ];

      if (!type || !validTypes.includes(type)) {
        return res.status(400).json({
          error: `Invalid type. Valid types: ${validTypes.join(", ")}`,
        });
      }

      const method = await prisma.paymentMethod.create({
        data: {
          name: name.trim(),
          type,
          accountNumber: accountNumber?.trim() || null,
          description: description?.trim() || null,
          isActive: isActive !== undefined ? Boolean(isActive) : true,
        },
      });

      res.status(201).json({
        message: "Payment method created successfully",
        data: method,
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // ══════════════════════════════════════════
  // UPDATE (ADMIN | CAHSIER)
  // PUT /payment-methods/:id
  // Body: { name?, type?, accountNumber?, description?, isActive? }
  // ══════════════════════════════════════════
  update: async (req, res) => {
    try {
      const { id } = req.params;
      const { name, type, accountNumber, description, isActive } = req.body;

      // Check exists
      const existing = await prisma.paymentMethod.findUnique({ where: { id } });
      if (!existing) {
        return res.status(404).json({ error: "Payment method not found" });
      }

      // Validate type if provided
      if (type) {
        const validTypes = [
          "VODAFONE_CASH",
          "ORANGE_CASH",
          "ETISALAT_CASH",
          "INSTAPAY",
          "OTHER",
        ];
        if (!validTypes.includes(type)) {
          return res.status(400).json({
            error: `Invalid type. Valid types: ${validTypes.join(", ")}`,
          });
        }
      }

      const updateData = {};
      if (name !== undefined) updateData.name = name.trim();
      if (type !== undefined) updateData.type = type;
      if (accountNumber !== undefined)
        updateData.accountNumber = accountNumber?.trim() || null;
      if (description !== undefined)
        updateData.description = description?.trim() || null;
      if (isActive !== undefined) updateData.isActive = Boolean(isActive);

      const method = await prisma.paymentMethod.update({
        where: { id },
        data: updateData,
      });

      res.status(200).json({
        message: "Payment method updated successfully",
        data: method,
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // ══════════════════════════════════════════
  // TOGGLE ACTIVE / INACTIVE (ADMIN | CAHSIER)
  // PATCH /payment-methods/:id/toggle
  // ══════════════════════════════════════════
  toggle: async (req, res) => {
    try {
      const { id } = req.params;

      const existing = await prisma.paymentMethod.findUnique({ where: { id } });
      if (!existing) {
        return res.status(404).json({ error: "Payment method not found" });
      }

      const method = await prisma.paymentMethod.update({
        where: { id },
        data: { isActive: !existing.isActive },
      });

      res.status(200).json({
        message: `Payment method ${method.isActive ? "activated" : "deactivated"} successfully`,
        data: method,
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // ══════════════════════════════════════════
  // DELETE (ADMIN)
  // DELETE /payment-methods/:id
  // Cannot delete if it has linked orders
  // ══════════════════════════════════════════
  delete: async (req, res) => {
    try {
      const { id } = req.params;

      const existing = await prisma.paymentMethod.findUnique({
        where: { id },
        include: {
          _count: { select: { orders: true } },
        },
      });

      if (!existing) {
        return res.status(404).json({ error: "Payment method not found" });
      }

      // Safety check: prevent deleting if orders are linked
      if (existing._count.orders > 0) {
        return res.status(400).json({
          error: `Cannot delete payment method. It is linked to ${existing._count.orders} order(s). Deactivate it instead.`,
        });
      }

      await prisma.paymentMethod.delete({ where: { id } });

      res.status(200).json({
        message: "Payment method deleted successfully",
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
};

module.exports = paymentMethodController;
