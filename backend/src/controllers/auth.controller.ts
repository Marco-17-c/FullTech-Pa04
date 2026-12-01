import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/User";

const getSecret = () => process.env.JWT_SECRET || "fulltech_secret_key";

export async function register(req: Request, res: Response) {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Nombre, correo y contraseña requeridos" });
    }

    const existingUser = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (existingUser) {
      return res.status(409).json({ message: "El correo ya está registrado" });
    }

    const hashedPassword = await bcrypt.hash(String(password), 10);
    const assignedRole = role === "admin" ? "admin" : "cliente";

    const createdUser = await User.create({
      name: String(name).trim(),
      email: String(email).toLowerCase().trim(),
      password: hashedPassword,
      role: assignedRole,
    });

    const token = jwt.sign(
      { id: createdUser._id.toString(), role: createdUser.role, email: createdUser.email },
      getSecret(),
      { expiresIn: "7d" }
    );

    return res.status(201).json({
      token,
      user: {
        id: createdUser._id,
        name: createdUser.name,
        email: createdUser.email,
        role: createdUser.role,
      },
    });
  } catch {
    return res.status(500).json({ message: "Error al registrar usuario" });
  }
}

export async function login(req: Request, res: Response) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Correo y contraseña requeridos" });
    }

    const user = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({ message: "Credenciales inválidas" });
    }

    const passwordMatches = await bcrypt.compare(String(password), user.password);
    if (!passwordMatches) {
      return res.status(401).json({ message: "Credenciales inválidas" });
    }

    const token = jwt.sign(
      { id: user._id.toString(), role: user.role, email: user.email },
      getSecret(),
      { expiresIn: "7d" }
    );

    return res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch {
    return res.status(500).json({ message: "Error al iniciar sesión" });
  }
}

export async function getProfile(req: Request, res: Response) {
  try {
    const currentUser = (req as Request & { user?: { id?: string } }).user;
    if (!currentUser?.id) {
      return res.status(401).json({ message: "No autenticado" });
    }

    const user = await User.findById(currentUser.id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    return res.json(user);
  } catch {
    return res.status(500).json({ message: "Error al obtener perfil" });
  }
}