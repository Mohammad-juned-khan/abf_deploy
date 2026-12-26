import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logoutUser } from '../../features/auth/authSlice';

function Logout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    dispatch(logoutUser()); // token + user sab clear
    navigate('/login'); // login page pe bhej do
  }, [dispatch, navigate]);

  return null; // koi UI dikhana zaruri nahi
}

export default Logout;
