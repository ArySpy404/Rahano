const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 50,
    },

    email: {
      type: String,
      required: true,
      unique: true,
    },

    password: {
      type: String,
      required: true,
    },

    profileImage: {
      type: String,
      default: null,
    },

    bio: {
      type: String,
      default: "هنوز توضیحی درباره خودت اضافه نکردی!",
      maxlength: 300,
    },

    lastLogin: {
      type: Date,
      default: null,
    },

    status: {
      type: String,
      enum: ["active", "inactive", "suspended"],
      default: "active",
    },

    emailVerified: {
      type: Boolean,
      default: false,
    },

    twoFactorEnabled: {
      type: Boolean,
      default: null,
    },

    appearance: {
      theme: {
        type: String,
        enum: ["light", "dark", "system"],
        default: "light",
      },

      accent: {
        type: String,
        enum: ["#5B35F6", "#287AF7", "#1FB995", "#E56E8D", "#F18C25"],
        default: "#5B35F5",
      },

      background: {
        type: String,
        enum: ["white", "gray"],
        default: "white",
      },

      compact: {
        type: Boolean,
        default: false,
      },

      reduceMotion: {
        type: Boolean,
        default: false,
      },

      fontSize: {
        type: String,
        enum: ["small", "normal", "large"],
        default: "normal",
      },
    },

    privacy: {
      showActivity: {
        type: Boolean,
        default: false,
      },
      allowMessages: {
        type: Boolean,
        default: false,
      },
      dataCollection: {
        type: Boolean,
        default: true,
      },
      personalizedContent: {
        type: Boolean,
        default: true,
      },
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("User", UserSchema);
