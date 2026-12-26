import { CircularProgress } from '@mui/material';
function Spinner() {
  return (
    <div className="flex justify-center items-center h-[300px]">
      <CircularProgress />
    </div>
  );
}

export default Spinner;
