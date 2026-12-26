import * as yup from "yup";

/* ================= STRICT COMMA FIELD ================= */

const strictCommaField = (label) =>
  yup
    .string()
    .trim()
    .required(`${label} is required`)
    .matches(
      /^[A-Za-z0-9]+(,\s?[A-Za-z0-9]+)*$/,
      `${label} must be comma separated values (letters & numbers only)`
    );

/* ================= NUMBER FIELD ================= */

const numberField = (label) =>
  yup
    .number()
    .transform((value, originalValue) =>
      originalValue === "" ? null : Number(originalValue)
    )
    .typeError(`${label} must be a number`)
    .min(0, `${label} cannot be negative`)
    .nullable();

/* ================= MAIN SCHEMA ================= */

export const editDprSchema = yup.object().shape({
  date: yup
    .string()
    .required("Date is required"),

  shift: yup
    .string()
    .required("Shift is required"),

  section_maintenance: numberField("Section Maintenance"),

  er_cleaning_sections: numberField("ER Cleaning Sections"),

  bottom_slab_replacement: numberField("Bottom Slab Replacement"),

  top_block_replacement: numberField("Top Block Replacement"),

  corbel_u_plate_sections: numberField("Corbel U Plate Sections"),

  headwall_casting_sections: numberField("Headwall Casting Sections"),

  burner_casting_nos: numberField("Burner Casting Nos"),

  folding_damper_repair_nos: numberField("Folding Damper Repair Nos"),

  peephole_cover_replacement: numberField("Peephole Cover Replacement"),
});


// import * as yup from "yup";

// export const editDprSchema = yup.object().shape({
//   date: yup
//     .string()
//     .required("Date is required"),

//   shift: yup
//     .string()
//     .required("Shift is required"),

// //   section_maintenance: yup
// //     .string()
// //     .test(
// //       "valid-comma-string",
// //       "Invalid format (use comma separated values)",
// //       (value) =>
// //         !value ||
// //         value
// //           .split(",")
// //           .map((v) => v.trim())
// //           .filter(Boolean).length > 0
// //     ),

//     section_maintenance: yup
//   .string()
//   .required("Section Maintenance is required")
//   .test(
//     "valid-comma-string",
//     "Invalid format (use comma separated values)",
//     (value) =>
//       value &&
//       value
//         .split(",")
//         .map((v) => v.trim())
//         .filter(Boolean).length > 0
//   ),

// //   er_cleaning_sections: yup.string(),

// //   bottom_slab_replacement: yup.string(),

// //   top_block_replacement: yup.string(),

// //   corbel_u_plate_sections: yup.string(),

// //   headwall_casting_sections: yup.string(),

//   er_cleaning_sections: yup
//   .string()
//   .required("ER Cleaning Sections is required"),

// bottom_slab_replacement: yup
//   .string()
//   .required("Bottom Slab Replacement is required"),

// top_block_replacement: yup
//   .string()
//   .required("Top Block Replacement is required"),

// corbel_u_plate_sections: yup
//   .string()
//   .required("Corbel U Plate Sections is required"),

// headwall_casting_sections: yup
//   .string()
//   .required("Headwall Casting Sections is required"),

//   burner_casting_nos: yup
//     .number()
//     .typeError("Must be a number")
//     .min(0, "Cannot be negative")
//     .nullable(),

//   folding_damper_repair_nos: yup
//     .number()
//     .typeError("Must be a number")
//     .min(0, "Cannot be negative")
//     .nullable(),

//   peephole_cover_replacement: yup
//     .number()
//     .typeError("Must be a number")
//     .min(0, "Cannot be negative")
//     .nullable(),
// });
