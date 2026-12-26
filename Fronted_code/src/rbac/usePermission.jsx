import { useMemo } from 'react';
import { useSelector } from 'react-redux';

export const usePermission = (permissionKey) => {
  const myPermissions = useSelector((state) => state.permissions.my);
   //console.log("Permission------------------------", myPermissions)

  const permissionSet = useMemo(
    () => new Set(Array.isArray(myPermissions) ? myPermissions : []),
    [myPermissions]
  );

  return permissionSet.has(permissionKey);
};

// its work perfect just optimised this
// import { useSelector } from 'react-redux';

// export const usePermission = (permissionKey) => {
//   const myPermissions = useSelector((state) => state.permissions.my);
//   //console.log('use permission --state.permission.my', myPermissions);
//   if (!Array.isArray(myPermissions)) return false;

//   return myPermissions.includes(permissionKey);
// };
