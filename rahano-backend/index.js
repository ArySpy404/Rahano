const express = require("express");
const app = express();
const bcrypt = require("bcrypt");
require("dotenv").config();
const mongoose = require("mongoose");
const MongoStore = require("connect-mongo").default;
app.use(express.json());
const Onboarding = require("./src/models/Onboarding");
const cors = require("cors");
const cloudflareUrl = `https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/ai/run/@cf/google/gemma-4-26b-a4b-it`;
const Roadmap = require("./src/models/Roadmap");
const multer = require("multer");
const path = require("path");
const fs = require("fs/promises");
const crypto = require("crypto");
const SupportMessage = require("./src/models/SupportMessage");

app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  }),
);
const User = require("./src/models/User");
const Notification = require("./src/models/Notification");
const session = require("express-session");
const { Session } = require("inspector");
const { errorMonitor } = require("events");
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 1000 * 60 * 60 * 24 * 7,
    },
    store: MongoStore.create({
      mongoUrl: process.env.MONGO_URL,
      collectionName: "session",
    }),
  }),
);

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "./uploads/profiles"));
  },
  filename: (req, file, cb) => {
    const uniqueName = crypto.randomUUID();
    const extension = path.extname(file.originalname);
    const finalName = uniqueName + extension;
    cb(null, finalName);
  },
});
const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    const allowedFormats = ["image/jpeg", "image/png", "image/webp"];
    const isAllowedFormat = allowedFormats.includes(file.mimetype);
    if (isAllowedFormat === true) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file format"));
    }
  },
});

app.post("/api/onboarding", (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({
      error: "Unauthorized",
    });
  }
  Onboarding.findOneAndUpdate(
    { user: req.session.userId },
    { ...req.body, user: req.session.userId },
    { returnDocument: "after", upsert: true, runValidators: true },
  )

    .then((result) => {
      res.json(result);
    })
    .catch((err) => {
      res.status(400).json({
        err: err.message,
      });
    });
});

app.get("/api/onboarding", (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({
      error: "Unauthorized",
    });
  }
  Onboarding.findOne({ user: req.session.userId })
    .then((result) => {
      if (!result) {
        return res.status(404).json({
          error: "Onboarding Not Found",
        });
      }
      res.json(result);
    })
    .catch((err) => {
      console.error(err);
      return res.status(500).json({
        error: "Internal server error",
      });
    });
});

app.get("/api/hello", (req, res) => {
  res.json({
    message: "rahano",
  });
});
app.post("/api/register", async (req, res) => {
  const { name, email, password, repeatPassword } = req.body;

  if (password !== repeatPassword) {
    return res.status(400).json({
      repeatPassword: "bad request",
    });
  }
  let user;
  let hashedPassword;
  let newUser;

  try {
    user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({
        email: "email is repetitive",
      });
    }
    hashedPassword = await bcrypt.hash(password, 10);
    newUser = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    res.json({
      name,
      email,
    });
  } catch (err) {
    console.error(err);

    if (err.code === 11000) {
      return res.status(400).json({
        email: "email is repetive",
      });
    } else {
      return res.status(500).json({
        err: "Internal server error",
      });
    }
  }
});

app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({
        email: "invalid credentials",
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        password: "invalid credentials",
      });
    }

    user.lastLogin = new Date();
    await user.save();

    req.session.userId = user._id.toString();

    try {
      req.session.save();

      return res.json({
        name: user.name,
        email: user.email,
      });
    } catch (err) {
      console.error(err);

      return res.status(500).json({
        error: "session error",
      });
    }
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      error: "Internal server error",
    });
  }
});

app.get("/api/me", async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({
        error: "User Not Found",
      });
    }

    const findUserId = await User.findById(req.session.userId);

    if (!findUserId) {
      return res.status(401).json({
        error: "User Not Found",
      });
    }
    console.log("Created At:", findUserId.createdAt);
    console.log("Created At Type:", typeof findUserId.createdAt);

    return res.json({
      name: findUserId.name,
      email: findUserId.email,
      profileImage: findUserId.profileImage,
      bio: findUserId.bio,
      createdAt: findUserId.createdAt,
      lastLogin: findUserId.lastLogin,
      status: findUserId.status,

      security: {
        password: Boolean(findUserId.password),
        email: findUserId.emailVerified,
        twoFactor: findUserId.twoFactorEnabled,
      },
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      error: "Internal server error",
    });
  }
});

app.patch("/api/me", async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({
        error: "Unauthorized",
      });
    }

    const { name, bio } = req.body;

    if (name === undefined && bio === undefined) {
      return res.status(400).json({
        error: "At least one field is required",
      });
    }

    const updateData = {};

    if (name !== undefined) {
      if (typeof name !== "string") {
        return res.status(400).json({
          error: "Name must be a string",
        });
      }

      const trimmedName = name.trim();

      if (trimmedName.length < 2 || trimmedName.length > 50) {
        return res.status(400).json({
          error: "Name must be between 2 and 50 characters",
        });
      }

      updateData.name = trimmedName;
    }

    if (bio !== undefined) {
      if (typeof bio !== "string") {
        return res.status(400).json({
          error: "Bio must be a string",
        });
      }

      const trimmedBio = bio.trim();

      if (trimmedBio.length > 300) {
        return res.status(400).json({
          error: "Bio cannot exceed 300 characters",
        });
      }

      updateData.bio = trimmedBio;
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.session.userId,
      { $set: updateData },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updatedUser) {
      return res.status(404).json({
        error: "User Not Found",
      });
    }

    return res.status(200).json({
      message: "Profile updated successfully",
      user: {
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        bio: updatedUser.bio,
        profileImage: updatedUser.profileImage,
        createdAt: updatedUser.createdAt,
      },
    });
  } catch (err) {
    console.error("Update Profile Error:", err);

    if (err.name === "ValidationError") {
      return res.status(400).json({
        error: "Validation failed",
      });
    }

    return res.status(500).json({
      error: "Internal server error",
    });
  }
});

app.post("/api/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({
        error: "Internal server error",
      });
    }

    res.clearCookie("connect.sid");

    return res.json({
      logout: "successful logout",
    });
  });
});

app.post("/api/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({
        error: "Internal server error",
      });
    } else {
      res.clearCookie("connect.sid");
      return res.json({
        logout: "successful logout",
      });
    }
  });
});

app.post("/api/roadmap", async (req, res) => {
  let ParseAIanswer;
  try {
    if (!req.session.userId) {
      return res.status(401).json({
        error: "Unauthorized",
      });
    }

    let onboardingData;
    try {
      onboardingData = await Onboarding.findOne({
        user: req.session.userId,
      });
      if (!onboardingData) {
        return res.status(404).json({
          error: "Data Not Found",
        });
      }
    } catch (err) {
      console.error(err);
      return res.status(500).json({
        error: "Internal Server Error",
      });
    }

    try {
      const existingRoadmap = await Roadmap.findOne({
        user: req.session.userId,
      });

      if (existingRoadmap) {
        return res.status(409).json({
          error: "Roadmap already exists",
        });
      }
    } catch (err) {
      console.error(err);
      return res.status(500).json({
        error: "Internal Server Error",
      });
    }

    const prompt = `
بر اساس اطلاعات زیر، یک نقشه راه یادگیری شخصی‌سازی‌شده بساز.

اطلاعات کاربر:
${JSON.stringify(onboardingData)}

قوانین خروجی:
1. خروجی باید فقط یک JSON معتبر باشد.
2. هیچ متن اضافه، توضیح، یا Markdown خارج از JSON ننویس.
3. خروجی باید یک آبجکت با کلید phases باشد.
4. phases باید آرایه‌ای از فازهای یادگیری باشد.
5. هر فاز باید شامل فیلدهای زیر باشد:
   - title: عنوان فاز به صورت رشته
   - description: توضیحات فاز به صورت رشته
   - exercises: آرایه‌ای از آبجکت‌های تمرین که هرکدام شامل title (رشته) و completed (مقدار بولی false) هستند.
   - completionStatus: مقدار بولی false
6. تعداد فازها و تمرین‌ها را متناسب با سطح، زمان و هدف کاربر تعیین کن.
7. فازها را به ترتیب منطقی از مباحث پایه تا مباحث پیشرفته تنظیم کن.
8. تمرین‌ها باید عملی، مشخص و متناسب با محتوای همان فاز باشند.
9. تمام متن‌های داخل JSON باید به زبان فارسی باشند، به‌جز اصطلاحات تخصصی که ترجمه آن‌ها مناسب نیست.

ساختار مورد انتظار:
{
  "phases": [
    {
      "title": "عنوان فاز",
      "description": "توضیحات فاز",
      "exercises":  [
  { "title": "تمرین اول", "completed": false },
  { "title": "تمرین دوم", "completed": false }
],
      "completionStatus": false
    }
  ]
}
`;

    try {
      const AIModel = await fetch(cloudflareUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}`,
        },
        body: JSON.stringify({
          model: "gemma-4-26b-a4b-it",
          messages: [
            {
              role: "system",
              content: "تو دستیار ساخت یادگیری رهانو هستی.",
            },
            {
              role: "user",
              content: prompt,
            },
          ],
        }),
      });
      if (AIModel.status === 401 || AIModel.status === 403) {
        console.error("Cloudflare AI authentication failed:", AIModel.status);

        return res.status(502).json({
          error: "AI service unavailable",
        });
      } else if (AIModel.status === 429) {
        return res.status(429).json({
          error: "AI service is busy",
        });
      } else if (AIModel.ok) {
        const Answer = await AIModel.json();

        if (
          Answer.result &&
          Answer.result.choices &&
          Array.isArray(Answer.result.choices) &&
          Answer.result.choices.length &&
          Answer.result.choices[0].message &&
          typeof Answer.result.choices[0].message.content === "string"
        ) {
          const AIanswer = Answer.result.choices[0].message.content;

          try {
            ParseAIanswer = JSON.parse(AIanswer);
          } catch (err) {
            console.error(err);
            return res.status(502).json({
              error: "Invalid response from AI service",
            });
          }
        } else {
          return res.status(502).json({
            error: "Invalid response from AI service",
          });
        }
        if (
          !(
            typeof ParseAIanswer === "object" &&
            ParseAIanswer !== null &&
            !Array.isArray(ParseAIanswer) &&
            Array.isArray(ParseAIanswer.phases) &&
            Object.keys(ParseAIanswer).length === 1 &&
            Object.keys(ParseAIanswer).includes("phases") &&
            ParseAIanswer.phases.length > 0 &&
            ParseAIanswer.phases.length <= 20 &&
            ParseAIanswer.phases.every(
              (phase) =>
                phase !== null &&
                typeof phase === "object" &&
                !Array.isArray(phase) &&
                typeof phase.title === "string" &&
                phase.title.trim().length > 0 &&
                phase.title.length <= 100 &&
                typeof phase.description === "string" &&
                phase.description.trim().length > 0 &&
                phase.description.length <= 600 &&
                Array.isArray(phase.exercises) &&
                phase.exercises.every(
                  (exercise) =>
                    exercise !== null &&
                    typeof exercise === "object" &&
                    !Array.isArray(exercise) &&
                    typeof exercise.title === "string" &&
                    exercise.title.trim().length > 0 &&
                    exercise.title.length <= 500 &&
                    Object.keys(exercise).length === 2 &&
                    Object.keys(exercise).includes("title") &&
                    Object.keys(exercise).includes("completed"),
                ) &&
                phase.exercises.length > 0 &&
                phase.exercises.length <= 10 &&
                typeof phase.completionStatus === "boolean",
            )
          )
        ) {
          return res.status(502).json({
            error: "Invalid response from AI service",
          });
        }
      } else {
        console.error("AI service request failed:", AIModel.status);

        return res.status(502).json({
          error: "AI service unavailable",
        });
      }
    } catch (err) {
      console.error(err);
      return res.status(502).json({
        error: "Invalid response from AI service",
      });
    }
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      error: "Internal Server Error",
    });
  }

  try {
    if (!ParseAIanswer) {
      return res.status(502).json({
        error: "Invalid response from AI service",
      });
    }

    const saveRoadmap = await Roadmap.create({
      user: req.session.userId,

      phases: ParseAIanswer.phases,
    });
    return res.json({
      saveRoadmap,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      error: "Internal Server Error",
    });
  }
});

app.post("/api/rahano-ai", async (req, res) => {
  try {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return res.status(400).json({
        error: "Request body must be a valid JSON object",
      });
    }
    const message = req.body?.message;

    if (typeof message !== "string" || message.trim() === "") {
      return res.status(400).json({
        error: "message should be a String",
      });
    }

    const response = await fetch(
      "https://api.cloudflare.com/client/v4/accounts/7ab089674e4908d053be24be1c25a6fd/ai/run/@cf/google/gemma-4-26b-a4b-it",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}`,
        },
        body: JSON.stringify({
          model: "gemma-4-26b-a4b-it",
          messages: [
            {
              role: "system",
              content:
                "You are the assistant for creating Rahano learning paths.Build a learning path based on the information provided by the user.Make the learning path realistic and adapt it to the user's current skill level and available learning time.",
            },
            {
              role: "user",
              content: message,
            },
          ],
        }),
      },
    );

    if (response.ok) {
      const data = await response.json();
      console.log(JSON.stringify(data, null, 2));
      if (
        data.result &&
        data.result.choices &&
        Array.isArray(data.result.choices) &&
        data.result.choices.length &&
        data.result.choices[0].message &&
        typeof data.result.choices[0].message.content === "string"
      ) {
        const AIResponse = data.result.choices[0].message.content;

        return res.json({
          answer: AIResponse,
        });
      } else {
        return res.status(502).json({
          error: "Invalid response from AI service",
        });
      }
    } else if (response.status === 401) {
      const errorData = await response.json().catch(() => null);

      console.error("status:", JSON.stringify(errorData, null, 2));
      return res.status(401).json({
        error: "Unauthorized",
      });
    } else if (response.status === 429) {
      return res.status(429).json({
        error: "Too many requests",
      });
    } else if (!response.ok) {
      const errorData = await response.json();
      console.log("status:", errorData);
      return res.status(response.status).json({
        error: "Response is Not Successfull",
      });
    }
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      err: "Internal Server Error",
    });
  }
});

app.get("/api/roadmap", async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({
        error: "Unauthorized",
      });
    }
    const findRoadmap = await Roadmap.findOne({
      user: req.session.userId,
    });
    if (!findRoadmap) {
      return res.status(404).json({
        error: "Not Found",
      });
    }
    return res.json({
      phases: findRoadmap.phases,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      error: "Internal Server Error",
    });
  }
});

app.patch("/api/roadmap/exercises/:exerciseId", async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({
        error: "Unauthorized",
      });
    }

    const { completed } = req.body ?? {};

    if (typeof completed !== "boolean") {
      return res.status(400).json({
        error: "Invalid completed value. Expected a boolean.",
      });
    }

    const { exerciseId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(exerciseId)) {
      return res.status(400).json({
        error: "Invalid exercise ID",
      });
    }

    const findRoadmap = await Roadmap.findOne({
      user: req.session.userId,
    });

    if (findRoadmap === null) {
      return res.status(404).json({
        error: "Roadmap Not Found",
      });
    }

    const targetPhase = findRoadmap.phases.find((phase) => {
      return phase.exercises.find(
        (exercise) => exercise._id.toString() === exerciseId,
      );
    });

    const targetExercise = targetPhase?.exercises.find(
      (exercise) => exercise._id.toString() === exerciseId,
    );

    if (!targetExercise) {
      return res.status(404).json({
        error: "Exercise Not Found",
      });
    }

    targetExercise.completed = completed;

    const isPhaseCompleted = targetPhase.exercises.every(
      (exercise) => exercise.completed === true,
    );

    targetPhase.completionStatus = isPhaseCompleted;

    await findRoadmap.save();

    return res.json({
      exerciseId: targetExercise._id,
      completed: targetExercise.completed,
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      error: "Internal Server Error",
    });
  }
});

app.delete("/api/me", async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({
        error: "Unauthorized",
      });
    }
    const user = await User.findById(req.session.userId);

    if (!user) {
      return res.status(404).json({
        error: "User Not Found",
      });
    } else {
      await Roadmap.deleteMany({
        user: user._id,
      });
      await Onboarding.deleteMany({
        user: user._id,
      });
      await User.findByIdAndDelete(req.session.userId);

      req.session.destroy((err) => {
        if (err) {
          return res.status(500).json({
            error: "Internal Server Error",
          });
        } else {
          return res.status(200).json({
            message: "حساب کاربری با موفقیت حذف شد",
          });
        }
      });
    }
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      error: "Internal Server Error",
    });
  }
});

function isAuthenticated(req, res, next) {
  console.log("AUTH CHECK:", req.session.userId);
  if (!req.session.userId) {
    return res.status(401).json({
      error: "Unauthorized",
    });
  }

  next();
}

function profileUploadError(err, req, res, next) {
  if (!err) return next();

  if (err instanceof multer.MulterError) {
    return res.status(400).json({
      error:
        err.code === "LIMIT_FILE_SIZE" ? "File Too Large" : "File Upload Error",
    });
  }

  if (
    err.message === "Invalid file format" ||
    err.message === "Invalid Image Content"
  ) {
    return res.status(400).json({
      error: "Invalid File Format",
    });
  }

  return res.status(500).json({
    error: "Internal Server Error",
  });
}

async function validateImgContent(req, res, next) {
  try {
    if (!req.file) {
      return next();
    }

    const { fileTypeFromFile } = await import("file-type");

    const detectedType = await fileTypeFromFile(req.file.path);

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!detectedType || !allowedTypes.includes(detectedType.mime)) {
      try {
        await fs.unlink(req.file.path);
      } catch (err) {
        console.error(err);
      }

      return res.status(400).json({
        error: "Invalid Image Content",
      });
    }

    next();
  } catch (err) {
    next(err);
  }
}

app.post(
  "/api/profiles/upload",
  isAuthenticated,
  upload.single("profileImg"),
  validateImgContent,
  async (req, res) => {
    let newFilePath = req.file?.path;

    try {
      console.log("UPLOAD ROUTE REACHED");
      if (!req.file) {
        return res.status(400).json({
          error: "File Not Found",
        });
      }

      const user = await User.findById(req.session.userId);

      if (!user) {
        return res.status(404).json({
          error: "User Not Found",
        });
      }

      const imagePath = `/uploads/profiles/${req.file.filename}`;
      const oldImg = user.profileImage;

      const updatedUser = await User.findByIdAndUpdate(
        req.session.userId,
        { profileImage: imagePath },
        { new: true },
      );

      if (!updatedUser) {
        return res.status(404).json({
          error: "User Not Found",
        });
      }

      console.log("Updated profile image:", updatedUser.profileImage);
      const checkUser = await User.findById(req.session.userId);
      console.log("Database:", checkUser.profileImage);

      newFilePath = null;

      if (
        oldImg &&
        oldImg !== imagePath &&
        oldImg.startsWith("/uploads/profiles/")
      ) {
        const oldFileName = path.basename(oldImg);

        const oldImgPath = path.join(
          __dirname,
          "uploads",
          "profiles",
          oldFileName,
        );

        try {
          await fs.unlink(oldImgPath);
        } catch (cleanupErr) {
          console.error("Old image cleanup failed:", cleanupErr);
        }
      }

      return res.json({
        message: "successful",
        profileImg: updatedUser.profileImage,
      });
    } catch (err) {
      console.error(err);

      if (newFilePath) {
        try {
          await fs.unlink(newFilePath);
        } catch (cleanupErr) {
          console.error("New image cleanup failed:", cleanupErr);
        }
      }

      return res.status(500).json({
        error: "Internal Server Error",
      });
    }
  },
);

app.get("/api/sessions", async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({
        error: "Unauthorized",
      });
    }

    const sessionsCollection = mongoose.connection.collection("sessions");

    const sessions = await sessionsCollection
      .find({
        "session.userId": req.session.userId,
        expires: { $gt: new Date() },
      })
      .toArray();

    const formattedSessions = sessions.map((session) => ({
      _id: session._id,
      createdAt: session.session.cookie?.expires,
      isCurrent: session._id === req.sessionID,
    }));

    return res.json({
      sessions: formattedSessions,
      total: formattedSessions.length,
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      error: "Internal Server Error",
    });
  }
});

app.delete("/api/sessions/:id", async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({
        error: "Unauthorized",
      });
    }

    const sessionId = req.params.id;

    if (req.sessionID === sessionId) {
      return res.status(403).json({
        error: "Cannot delete current session",
        message: "امکان حذف نشست فعلی وجود ندارد",
      });
    }

    const sessions = mongoose.connection.collection("sessions");

    const targetSession = await sessions.findOne({
      _id: sessionId,
    });

    if (!targetSession) {
      return res.status(404).json({
        error: "Session not found",
      });
    }

    const sessionData = JSON.parse(targetSession.session);

    if (String(sessionData.userId) !== String(req.session.userId)) {
      return res.status(403).json({
        error: "Forbidden",
      });
    }

    await sessions.deleteOne({
      _id: sessionId,
    });

    return res.status(200).json({
      message: "Session deleted succssfully",
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      error: "Internal Server Error",
    });
  }
});

app.delete("/api/sessions", async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({
        error: "Unauthorized",
      });
    }

    const userId = String(req.session.userId);
    const sessions = mongoose.connection.collection("sessions");

    const allSessions = await session.find({}).toArray();

    const userSessions = allSessions.filter((session) => {
      try {
        const data = JSON.parse(session.session);
        return String(data.userId) === userId;
      } catch {
        return false;
      }
    });

    await sessions.deleteMany({
      _id: {
        $in: userSessions.map((session) => session._id),
      },
    });

    res.clearCookie("connect.sid");

    return res.status(200).json({
      message: "All sessions seleted succesfully",
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      error: "Internal Server Error",
    });
  }
});

app.put("/api/change-password", async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({
        error: "Unauthorized",
      });
    }

    const { currentPassword, newPassword, repeatPassword } = req.body;

    if (!currentPassword || !newPassword || !repeatPassword) {
      return res.status(400).json({
        error: "All fields are required",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        error: "Password must be at least 8 characters",
      });
    }
    if (newPassword !== repeatPassword) {
      return res.status(400).json({
        error: "Passwords do not match",
      });
    }

    const user = await User.findById(req.session.userId);

    if (!user) {
      return res.status(404).json({
        error: "User Not Found",
      });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({
        error: "Current password is incorrect",
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    user.password = hashedPassword;
    await user.save();

    return res.status(200).json({
      message: "Password changed successfully",
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      error: "Internal Server Error",
    });
  }
});

app.get("/api/notifications", async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({
        error: "Unauthorized",
      });
    }

    const notifications = await Notification.find({
      userId: req.session.userId,
    })
      .sort({ createdAt: -1 })
      .limit(50);

    return res.status(200).json({
      notifications,
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      error: "Internal Server Error",
    });
  }
});

app.get("/api/privacy-data", async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({
        error: "Unauthorized",
      });
    }

    const user = await User.findById(req.session.userId);
    if (!user) {
      return res.status(404).json({
        error: "User Not Found",
      });
    }

    const privacy = user.privacy;

    return res.status(200).json({
      privacy,
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      error: "Internal Server Error",
    });
  }
});

app.get("/api/privacy-data", async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({
        error: "Unauthorized",
      });
    }

    const user = await User.findById(req.session.userId);
    if (!user) {
      return res.status(404).json({
        error: "User Not Found",
      });
    }

    const privacy = user.privacy;

    return res.status(200).json({
      privacy,
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      error: "Internal Server Error",
    });
  }
});

app.get("/api/privacy-data/export", async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({
        error: "Unauthorized",
      });
    }

    const user = await User.findById(req.session.userId);
    if (!user) {
      return res.status(404).json({
        error: "User Not Found",
      });
    }

    const accountData = {
      name: user.name,
      email: user.email,
      emailVerified: user.emailVerified,
      twoFactorEnabled: user.twoFactorEnabled,
      status: user.status,
      lastLogin: user.lastLogin,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };

    const profileData = {
      profileImg: user.profileImage,
      bio: user.bio,
    };

    const privacyData = user.privacy;

    const learningData = {
      field: Onboarding.field,
      level: Onboarding.level,
      learningTime: Onboarding.learningTime,
      learningModel: Onboarding.learningModel,
    };

    const roadmapData = Roadmap;

    const notificationsData = await Notification.find({
      user: req.session.userId,
    });

    const exportData = {
      exportInfo: {
        platform: "Rahano",
        exportedAt: new Date(),
        formatVersion: 1,
      },
      account: accountData,
      profile: profileData,
      privacy: privacyData,
      learning: learningData,
      roadmap: roadmapData,
      notifications: notificationsData,
    };

    const fileName = `rahano-data-${Date.now()}.json`;

    res.setHeader("Content-Type", "application/json");

    res.setHeader("Content-Disposition", `attachment; filename="${fileName}"`);

    return res.status(200).send(JSON.stringify(exportData, null, 2));
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      error: "Internal Server Error",
    });
  }
});

app.delete("/api/privacy-data/history", async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({
        error: "Unauthorized",
      });
    }

    const user = await User.findById(req.session.userId);

    if (!user) {
      return res.status(404).json({
        error: "User Not Found",
      });
    }

    const roadmap = await Roadmap.findOne({
      user: req.session.userId,
    });

    if (!roadmap) {
      return res.status(200).json({
        message: "History Deleted Successfully",
      });
    }
    await Roadmap.deleteOne({
      user: req.session.userId,
    });

    return res.status(200).json({
      error: "History Deleted Successfully",
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

app.delete("/api/privacy-data/account", async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({
        error: "Unauthorized",
      });
    }

    const userId = req.session.userId;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        error: "User Not Found",
      });
    }

    await Roadmap.deleteMany({ user: userId });

    await Notification.deleteMany({ user: userId });

    await Onboarding.deleteMany({ user: userId });

    await User.findByIdAndDelete(userId);

    await new Promise((resolve, reject) => {
      req.session.destroy((err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    res.clearCookie("connect.sid");

    return res.status(200).json({
      message: "Account Deleted Successfully",
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      error: "Internal Server Error",
    });
  }
});

app.post("/api/support", async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({
        error: "Unauthorized",
      });
    }

    const user = await User.findById(req.session.userId);

    if (!user) {
      return res.status(404).json({
        error: "User Not Found",
      });
    }

    const { message } = req.body;

    if (typeof message !== "string") {
      return res.status(400).json({
        error: "متن پیام باید از نوع رشته باشد",
      });
    }

    const trimmedMessage = message.trim();

    if (!trimmedMessage) {
      return res.status(400).json({
        error: "متن پیام نمی‌تواند خالی باشد",
      });
    }

    if (trimmedMessage.length > 2000) {
      return res.status(400).json({
        error: "حداکثر طول پیام 2000 کاراکتر است",
      });
    }

    const supportMessage = await SupportMessage.create({
      user: user._id,
      message: trimmedMessage,
      status: "pending",
    });

    return res.status(201).json({
      message: "پیام شما با موفقیت ثبت شد",
      supportMessage,
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      error: "Internal Server Error",
    });
  }
});

app.use(profileUploadError);

app.listen(3001, () => {
  console.log("backend is running");
});
mongoose
  .connect(process.env.MONGO_URL)
  .then(() => {
    console.log("connected");
  })
  .catch((err) => {
    console.log(err);
  });
