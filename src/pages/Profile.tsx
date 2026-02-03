import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Phone, Mail, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { UserLayout } from '@/components/layout/UserLayout';
import { useProfile, useUpdateProfile } from '@/hooks/useProfile';
import { useAuth } from '@/lib/auth';

export default function Profile() {
  const navigate = useNavigate();
  const { user, isLoading: authLoading } = useAuth();
  const { data: profile, isLoading: profileLoading } = useProfile();
  const updateProfile = useUpdateProfile();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  // Set initial values when profile loads
  if (profile && !isEditing && fullName === '' && phone === '') {
    setFullName(profile.full_name || '');
    setPhone(profile.phone || '');
  }

  const handleSave = async () => {
    await updateProfile.mutateAsync({
      full_name: fullName,
      phone: phone,
    });
    setIsEditing(false);
  };

  if (authLoading || profileLoading) {
    return (
      <UserLayout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="animate-pulse text-muted-foreground">Loading...</div>
        </div>
      </UserLayout>
    );
  }

  if (!user) {
    return (
      <UserLayout>
        <div className="min-h-[60vh] flex flex-col items-center justify-center">
          <p className="text-foreground text-lg mb-2">Sign in to view your profile</p>
          <div className="flex gap-4">
            <Button variant="outline" onClick={() => navigate('/login')}>
              Sign In
            </Button>
            <Button className="btn-gold" onClick={() => navigate('/signup')}>
              Sign Up
            </Button>
          </div>
        </div>
      </UserLayout>
    );
  }

  return (
    <UserLayout>
      {/* Header */}
      <section className="bg-primary py-16 pt-24">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl font-serif font-bold text-primary-foreground mb-4">
            My Profile
          </h1>
          <p className="text-primary-foreground/80">
            Manage your personal information
          </p>
        </div>
      </section>

      {/* Profile Form */}
      <section className="py-12">
        <div className="container mx-auto px-4 max-w-2xl">
          <div className="card-elegant p-6 md:p-8">
            {/* Avatar */}
            <div className="flex items-center gap-4 mb-8 pb-8 border-b border-border">
              <div className="w-20 h-20 rounded-full bg-accent flex items-center justify-center">
                <span className="text-3xl font-serif font-bold text-accent-foreground">
                  {profile?.full_name?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase()}
                </span>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-foreground">
                  {profile?.full_name || 'Welcome!'}
                </h2>
                <p className="text-muted-foreground">{profile?.email}</p>
              </div>
            </div>

            <div className="space-y-6">
              {/* Email - Read Only */}
              <div>
                <Label className="flex items-center gap-2 mb-2">
                  <Mail className="w-4 h-4" />
                  Email Address
                </Label>
                <Input
                  value={profile?.email || ''}
                  disabled
                  className="bg-muted"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Email cannot be changed
                </p>
              </div>

              {/* Full Name */}
              <div>
                <Label className="flex items-center gap-2 mb-2">
                  <User className="w-4 h-4" />
                  Full Name
                </Label>
                <Input
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    setIsEditing(true);
                  }}
                  placeholder="Enter your full name"
                />
              </div>

              {/* Phone */}
              <div>
                <Label className="flex items-center gap-2 mb-2">
                  <Phone className="w-4 h-4" />
                  Phone Number
                </Label>
                <Input
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    setIsEditing(true);
                  }}
                  placeholder="Enter your phone number"
                />
              </div>

              {/* Save Button */}
              {isEditing && (
                <Button
                  className="w-full btn-gold"
                  onClick={handleSave}
                  disabled={updateProfile.isPending}
                >
                  <Save className="w-4 h-4 mr-2" />
                  {updateProfile.isPending ? 'Saving...' : 'Save Changes'}
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>
    </UserLayout>
  );
}
