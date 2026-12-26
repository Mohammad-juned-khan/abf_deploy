import { Toaster } from "sonner";
import PrivateRoutes from "./routes/PrivateRoutes";
import PublicRoutes from "./routes/PublicRoutes";

function App() {
  return (
    <div className="bg-[#F1F8FE] overflow-y-hidden h-[100vh]">
      <Toaster richColors position="top-right" />

      <PrivateRoutes />

      <PublicRoutes />
    </div>
  );
}

export default App;

// import { Toaster } from 'sonner';
// import PrivateRoutes from './routes/PrivateRoutes';
// import PublicRoutes from './routes/PublicRoutes';

// import { useEffect } from 'react';

// import { startAutoLogout } from './pages/Auth/autoLogout';

// import  store  from './app/store';

// function App() {

//     useEffect(() => {
//     const token = localStorage.getItem('access_token');
//     const expiry = localStorage.getItem('token_expiry');

//     if (token && expiry) {
//       startAutoLogout(store);
//     }
//   }, []);
//   return (
//     <div className="bg-[#F1F8FE] overflow-y-hidden h-[100vh]">
//       <Toaster richColors position="top-right" />

//       <PrivateRoutes />

//       <PublicRoutes />
//     </div>
//   );
// }

// export default App;
//19-jan
// import { Toaster } from 'sonner';
// import PrivateRoutes from './routes/PrivateRoutes';
// import PublicRoutes from './routes/PublicRoutes';

// function App() {
//   return (
//     <div className="bg-[#F1F8FE] overflow-y-hidden h-[100vh]">
//       <Toaster richColors position="top-right" />

//       <PrivateRoutes />

//       <PublicRoutes />
//     </div>
//   );
// }

// export default App;

// import { Toaster } from 'sonner';
// import PrivateRoutes from './routes/PrivateRoutes';
// import PublicRoutes from './routes/PublicRoutes';

// //import { useSocket } from './socket/useSocket'; // ✅ import hook
// import { usePermissionSocket } from './socket/usePermissionSocket';
// function App() {
//   // ✅ CALL HOOK HERE (NOT INSIDE JSX)
//   // useSocket();
//   // usePermissionSocket();
//   return (
//     <div className="bg-[#F1F8FE] overflow-hidden">
//       <Toaster richColors position="top-right" />
//       <PrivateRoutes />
//       <PublicRoutes />
//     </div>
//   );
// }

// export default App;
