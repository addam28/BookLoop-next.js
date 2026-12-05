const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

const connectDB = require('../config/db');
const User = require('../models/User');

const PERMANENT_ADMIN_EMAIL = 'admin@bookloop.com';
const DEFAULT_ADMIN_NAME = 'BookLoop Admin';

/**
 * Idempotently creates the permanent platform administrator account using the
 * existing User model (and its bcrypt pre-save hashing hook).
 *
 * - Never creates a duplicate account.
 * - Never overwrites or resets an existing admin's password.
 * - Never alters non-admin user records.
 *
 * @param {{ ignoreMissingPassword?: boolean }} [options]
 * @returns {Promise<{ status: string, created: boolean, user: object | null }>}
 */
async function ensurePermanentAdmin(options = {}) {
  const { ignoreMissingPassword = false } = options;

  const existingUser = await User.findOne({ email: PERMANENT_ADMIN_EMAIL });

  if (existingUser) {
    if (existingUser.role === 'admin') {
      return {
        status: 'already_exists',
        created: false,
        user: existingUser.toJSON()
      };
    }

    throw new Error(
      `Cannot set up permanent admin: an existing non-admin user record already uses ${PERMANENT_ADMIN_EMAIL}.`
    );
  }

  const initialPassword = process.env.ADMIN_INITIAL_PASSWORD;
  if (!initialPassword || !initialPassword.trim()) {
    if (ignoreMissingPassword) {
      return {
        status: 'skipped_missing_env',
        created: false,
        user: null
      };
    }

    throw new Error(
      'ADMIN_INITIAL_PASSWORD environment variable is required to create the initial permanent admin account.'
    );
  }

  if (initialPassword.length < 6) {
    throw new Error('ADMIN_INITIAL_PASSWORD must be at least 6 characters long.');
  }

  const adminName =
    (process.env.ADMIN_NAME || DEFAULT_ADMIN_NAME).trim() || DEFAULT_ADMIN_NAME;

  try {
    // Password is automatically hashed by UserSchema pre('save') hook with bcrypt
    const adminUser = await User.create({
      name: adminName,
      email: PERMANENT_ADMIN_EMAIL,
      password: initialPassword,
      role: 'admin',
      university: 'BookLoop Administration',
      department: 'Platform Operations'
    });

    return {
      status: 'created',
      created: true,
      user: adminUser.toJSON()
    };
  } catch (error) {
    // Guard against concurrent executions hitting the unique email index
    if (error && error.code === 11000) {
      const raceUser = await User.findOne({ email: PERMANENT_ADMIN_EMAIL });
      if (raceUser && raceUser.role === 'admin') {
        return {
          status: 'already_exists',
          created: false,
          user: raceUser.toJSON()
        };
      }
    }
    throw error;
  }
}

async function runCli() {
  dotenv.config({ path: path.resolve(__dirname, '../.env') });

  let exitCode = 0;
  try {
    await connectDB();
    const result = await ensurePermanentAdmin({ ignoreMissingPassword: false });

    if (result.created) {
      console.log(
        `[Admin Setup] Created permanent admin account: ${result.user.email} (role: ${result.user.role}).`
      );
    } else if (result.status === 'already_exists') {
      console.log(
        `[Admin Setup] Permanent admin account (${PERMANENT_ADMIN_EMAIL}) already exists with role "admin". Existing password and record were preserved.`
      );
    }
  } catch (error) {
    console.error(`[Admin Setup Error] ${error.message}`);
    exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close(false);
    }
  }

  process.exit(exitCode);
}

if (require.main === module) {
  runCli();
}

module.exports = {
  ensurePermanentAdmin,
  PERMANENT_ADMIN_EMAIL
};
