function NormalizeDateToISO(dateInput) {
  if (!dateInput) return ""; // 👈 IMPORTANT

  // Date object
  if (dateInput instanceof Date) {
    return dateInput.toISOString().split("T")[0];
  }

  if (typeof dateInput !== "string") return "";

  // already yyyy-mm-dd
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateInput)) {
    return dateInput;
  }

  // dd-mm-yyyy → yyyy-mm-dd
  if (/^\d{2}-\d{2}-\d{4}$/.test(dateInput)) {
    const [dd, mm, yyyy] = dateInput.split("-");
    return `${yyyy}-${mm}-${dd}`;
  }

  return "";
}

export default NormalizeDateToISO;

//9-feb
// // ISO Formate(YYYY-MM-DD)
// function NormalizeDateToISO(dateStr) {
//   if (!dateStr) return null;


//   // already yyyy-mm-dd
//   if (dateStr.includes('-') && dateStr.split('-')[0].length === 4) {
//     return dateStr;
//   }
  

//   // dd-mm-yyyy → yyyy-mm-dd
//   const [dd, mm, yyyy] = dateStr.split('-');
//   return `${yyyy}-${mm.padStart(2, '0')}-${dd.padStart(2, '0')}`;
// }

// export default NormalizeDateToISO;
