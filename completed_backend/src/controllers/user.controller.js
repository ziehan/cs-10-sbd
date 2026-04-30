const UserService = require('../services/user.service');
const { AppError } = require('../middleware/errorHandler');
const redisClient = require('../database/redis');
const User = require('../models/user.model');

class UserController {
  static async register(req, res, next) {
    try {
      const { name, username, email, phone, password } = req.body;
      const user = await UserService.register({ name, username, email, phone, password });
      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        payload: user,
      });
    } catch (error) {
      next(error);
    }
  }

  static async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const { token, user } = await UserService.login(email, password);
      // Return only user data (no token) for /user/login
      res.status(200).json({
        success: true,
        message: 'Login successful',
        payload: user,
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateProfile(req, res, next) {
    try {
      const { id, name, username, email, phone, password, balance } = req.body;

      const oldUser = await User.findById(id);

      const updatedUser = await UserService.updateProfile(id, {
        name,
        username,
        email,
        phone,
        password,
        balance
      });

      if (oldUser?.email) {
        await redisClient.del(`user:${oldUser.email}`);
      }

      if (email) {
        await redisClient.del(`user:${email}`);
      }

      res.status(200).json({
        success: true,
        message: 'User updated successfully (Cache invalidated)',
        payload: updatedUser,
      });

    } catch (error) {
      next(error);
    }
  }

  static async getTransactionHistory(req, res, next) {
    try {
      const userId = req.user.userId;
      const history = await UserService.getTransactionHistory(userId);
      res.status(200).json({
        success: true,
        message: 'Transaction history retrieved',
        payload: history,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getTotalSpent(req, res, next) {
    try {
      const userId = req.user.userId;
      const totalSpent = await UserService.getTotalSpent(userId);
      res.status(200).json({
        success: true,
        message: 'Total spent retrieved',
        payload: { total_spent: totalSpent },
      });
    } catch (error) {
      next(error);
    }
  }

  static async getUserByEmail(req, res, next) {
    try {
      const { email } = req.params;

      const cachedUser = await redisClient.get(`user:${email}`);

      if (cachedUser) {
        return res.status(200).json({
          success: true,
          message: 'User Found (Cache HIT)',
          source: 'cache',
          payload: JSON.parse(cachedUser),
        });
      }

      const user = await User.findByEmail(email);

      if (!user) {
        throw new AppError('User not found', 404);
      }

      await redisClient.setEx(
        `user:${email}`,
        60,
        JSON.stringify(user)
      );

      return res.status(200).json({
        success: true,
        message: 'User Found (Cache MISS)',
        source: 'database',
        payload: user,
      });

    } catch (error) {
      next(error);
    }
  }
}

module.exports = UserController;