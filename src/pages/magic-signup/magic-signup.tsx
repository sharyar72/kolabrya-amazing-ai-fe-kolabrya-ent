import React, { useState } from 'react';
import { Button } from '@mui/material';
import { useNavigate } from '@reach/router';
import Input from 'components/form/Input'; // Adjust path if needed
import routes from 'router/routes'; // Adjust path if needed
import { UserService } from 'services/userservice';
import { toast } from 'react-toastify';
import { AuthService } from 'services/authservice';
import { useAppDispatch } from 'store/store-hooks';
import { updatedUserData } from 'store/slices/user-slice';
import { AxiosError } from 'axios';

const MagicSignup: React.FC = () => {
  const [email, setEmail] = useState<string>('');
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); // prevent default form submission

    if (!email.trim()) {
      toast.error('Please enter your email address.');
      return;
    }
    try {
      const { data } = await AuthService.insuranceTrialSignUp(email);
       navigate(routes?.magicLinkSent?.replace(":email", email));
     
    } catch (error : any) {
      toast.error(error?.response?.data?.body?.message ||  'Error signing up for trial insurance.');

    }
    // await  UserService.SaveAccessToken('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyIjp7ImlkIjo0NTR9LCJpYXQiOjE3NTMzNzM5MDksImV4cCI6MTc1MzM3NzUwOSwiYXVkIjoiNDU0IiwiaXNzIjoib3NzLmtvbGFicnlhLmFpIn0.3EFFHIW9XQxKH8YfQVVOIVnDJM60Nyec2FoReiIFtkA')

   
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col justify-center items-center p-4">
      <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-md">
        <div className="flex justify-center mb-6">
          <img src="/images/kolabryaLogo.png" alt="Company Logo" className="h-14" />
        </div>
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-2">Get Started</h2>
        <p className="text-center text-gray-500 mb-8">Create your account to continue.</p>

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
              Email Address
            </label>
            <Input
              type="email"
              id="email"
              name="email"
              value={email}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />
          </div>

          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{
              bgcolor: '#0090FF',
              mt: 2,
              mb: 2,
              py: 1.5,
              '&:hover': {
                bgcolor: '#0073cc',
              },
            }}
          >
            Sign In
          </Button>
        </form>
      </div>
    </div>
  );
};

export default MagicSignup;
