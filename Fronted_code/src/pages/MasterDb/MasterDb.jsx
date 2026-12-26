import { Outlet } from 'react-router-dom';

const MasterDb = () => {
  return (
    // bg-[#F7F9FC]
    <div className="w-full h-screen p-5 overflow-y-auto bg-[#F1F8FE] font-urbanist  ">
      <Outlet />
    </div>
  );
};

export default MasterDb;
