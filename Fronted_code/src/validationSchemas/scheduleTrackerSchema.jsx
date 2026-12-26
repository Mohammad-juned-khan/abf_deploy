import * as yup from "yup";

export const scheduleTrackerSchema = yup.object().shape({
  name: yup
    .string()
    .trim()
    .required("Activity name is required")
    .min(3, "Activity name must be at least 3 characters")
    .max(100, "Activity name cannot exceed 100 characters")
    .matches(/^[A-Za-z\s]+$/, {
      message: "Activity name can only contain letters",
      excludeEmptyString: true,
    }),

  date: yup.string().required("Activity date is required"),

  sections: yup
    .array()
    .min(1, "Please select at least 1 section")
    .required("Sections are required"),

  shifts: yup
    .array()
    .min(2, "Please select at least 2 shifts")
    .required("Shifts are required"),
});

export const rescheduleSchema = yup.object().shape({
  next_maintenance_date: yup
    .string()
    .required("Next maintenance date is required"),

  sections: yup
    .array()
    .min(1, "Please select at least 1 section")
    .required("Sections are required"),
});
