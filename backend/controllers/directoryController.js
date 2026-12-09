
const User = require("../models/User");
const EmployeeProfile = require("../models/EmployeeProfile");

// SEARCH EMPLOYEE DIRECTORY
exports.searchEmployees = async (req, res) => {
  try {
    const {
      search,
      department,
      skill,
      availability
    } = req.query;

    const userFilter = {
      isActive: true,
      role: "employee"
    };

    // Search by name, employee ID or designation
    if (search && search.trim()) {
      const searchValue = search.trim().replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      userFilter.$or = [
        {
          name: {
            $regex: searchValue,
            $options: "i"
          }
        },
        {
          employeeId: {
            $regex: searchValue,
            $options: "i"
          }
        },
        {
          designation: {
            $regex: searchValue,
            $options: "i"
          }
        }
      ];
    }

    if (department) {
      userFilter.department = department.trim();
    }

    const users = await User.find(userFilter)
      .select("name employeeId email department designation")
      .lean();

    const ids = users.map(user => user._id);

    if (ids.length === 0) {
      return res.json([]);
    }

    const profileFilter = {
      employee: {
        $in: ids
      }
    };

    // Filter by skill
    if (skill && skill.trim()) {
      const skillValue = skill.trim().replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      profileFilter["skills.name"] = {
        $regex: skillValue,
        $options: "i"
      };
    }

    // Filter by availability
    const allowedAvailability = [
      "Available",
      "Busy",
      "On Leave"
    ];

    if (availability) {
      if (!allowedAvailability.includes(availability)) {
        return res.status(400).json({
          message: "Invalid availability filter"
        });
      }

      profileFilter.availability = availability;
    }

    const profiles = await EmployeeProfile.find(profileFilter)
      .populate(
        "employee",
        "name employeeId email department designation"
      )
      .lean();

    return res.json(profiles);

  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};


// EMPLOYEE: UPDATE MY PROFILE
exports.updateMyProfile = async (req, res) => {
  try {
    const {
      phone,
      skills,
      bio
    } = req.body;

    // Validate skills
    if (
      skills !== undefined &&
      !Array.isArray(skills)
    ) {
      return res.status(400).json({
        message: "Skills must be an array"
      });
    }

    if (skills && skills.length > 30) {
      return res.status(400).json({
        message: "Maximum 30 skills are allowed"
      });
    }

    // Validate phone
    if (
      phone !== undefined &&
      typeof phone !== "string"
    ) {
      return res.status(400).json({
        message: "Invalid phone number"
      });
    }

    // Validate bio
    if (
      bio !== undefined &&
      typeof bio !== "string"
    ) {
      return res.status(400).json({
        message: "Bio must be a string"
      });
    }

    const updateData = {};

    if (phone !== undefined) {
      updateData.phone = phone.trim();
    }

    if (skills !== undefined) {
      updateData.skills = skills;
    }

    if (bio !== undefined) {
      updateData.bio = bio.trim();
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        message: "No profile information provided"
      });
    }

    const profile = await EmployeeProfile.findOneAndUpdate(
      {
        employee: req.user._id
      },
      {
        $set: updateData
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    return res.json({
      success: true,
      message: "Profile updated successfully",
      profile
    });

  } catch (error) {
    return res.status(400).json({
      message: error.message
    });
  }
};


// EMPLOYEE: UPDATE MY AVAILABILITY
exports.updateAvailability = async (req, res) => {
  try {
    const allowed = [
      "Available",
      "Busy",
      "On Leave"
    ];

    const { availability } = req.body;

    if (!allowed.includes(availability)) {
      return res.status(400).json({
        message: "Invalid availability"
      });
    }

    const profile = await EmployeeProfile.findOneAndUpdate(
      {
        employee: req.user._id
      },
      {
        $set: {
          availability
        }
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    return res.json({
      success: true,
      message: "Availability updated successfully",
      profile
    });

  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};
