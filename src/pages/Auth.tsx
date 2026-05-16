import { useAppContext } from '../store';
import { useNavigate } from 'react-router-dom';
import { Card, Button } from '../components/ui';
import { v4 as uuidv4 } from 'uuid';

export default function Auth() {
  const { login } = useAppContext();
  const navigate = useNavigate();

  const handleLogin = () => {
    // Mock user for frontend-only
    const user = {
      id: uuidv4(),
      name: 'Demo User',
      email: 'demo@example.com'
    };
    login(user);
    navigate('/');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50">
      <div className="max-w-md w-full">
        <div className="text-center mb-10">
          <div className="w-16 h-16 rounded-xl bg-slate-900 flex items-center justify-center text-white font-bold text-2xl mx-auto mb-4 tracking-tighter shadow-md">
            FS
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Welcome to FinSight
          </h1>
          <p className="text-slate-500 mt-2 text-sm font-medium">
            Start your financial journey today
          </p>
        </div>

        <Card>
          <div className="flex flex-col gap-5">
            <p className="text-center text-slate-600 text-sm">
              This is a frontend-only demo. You can log in instantly without any credentials.
            </p>
            <Button onClick={handleLogin} className="mt-2 w-full py-2.5">
              Enter Dashboard
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
