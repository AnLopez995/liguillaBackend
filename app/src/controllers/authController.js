import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { User } from "../models/index.js";

export const register = async (req, res) => {
  try {
    const { display_name, email, password, role } = req.body;
    const exists = await User.findOne({ where: { email } });
    if (exists) return res.status(400).json({ error: "Email ya registrado" });
    const password_hash = await bcrypt.hash(password, 10);
    const user = await User.create({
      display_name,
      email,
      password_hash,
      role: role || "USER",
    });
    res
      .status(201)
      .json({
        id: user.id,
        display_name: user.display_name,
        email: user.email,
      });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(400).json({ error: "Credenciales inválidas" });
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(400).json({ error: "Credenciales inválidas" });
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );
    res.json({
      token,
      user: { id: user.id, display_name: user.display_name, role: user.role },
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
