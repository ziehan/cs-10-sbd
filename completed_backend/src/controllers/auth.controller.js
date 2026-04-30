const UserService = require('../services/user.service');

class AuthController {
  static async register(req, res, next) {
    try {
      const { name, username, email, phone, password } = req.body;

      const user = await UserService.register({
        name,
        username,
        email,
        phone,
        password
      });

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
      const result = await UserService.login(email, password);
      res.status(200).json({
        success: true,
        message: 'Login successful',
        payload: result,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = AuthController;