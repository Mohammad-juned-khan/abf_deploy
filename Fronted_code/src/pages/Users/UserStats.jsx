import Dasboard_back from "../../assets/images/Dasboard_back.png";

function UserStats({ totalUsers, activeUsers, pendingInvitations }) {
  const stats = [
    { title: "Total Users", value: totalUsers },
    { title: "Active Users", value: activeUsers },
    { title: "Pending Invitations", value: pendingInvitations },
  ];

  return (
    <div
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4 rounded-2xl"
      style={{
        backgroundImage: `url(${Dasboard_back})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {stats.map((item, i) => (
        <div
          key={i}
          className="flex flex-col justify-between bg-[#D9F3F9]/80 rounded-2xl shadow-md px-4 py-3 backdrop-blur-sm border border-white"
        >
          <span className="text-sm font-semibold text-[#4A4A4A]">Total</span>

          <div className="flex items-center justify-between">
            <span className="text-lg font-semibold text-[#212121]">
              {item.title}
            </span>

            <span className="text-lg font-bold bg-white px-4 py-1 rounded-lg shadow-sm">
              {item.value}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

export default UserStats;
