import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, ArrowLeft, KeyRound, ShieldCheck } from "lucide-react";
import { SITE_INFO } from "@/config/site";
import { toast } from "sonner";

const signInSchema = z.object({
  email: z.string().trim().email({ message: "อีเมลไม่ถูกต้อง" }).max(255),
  password: z.string().min(6, { message: "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร" }).max(72),
});

const signUpSchema = z.object({
  fullName: z.string().trim().min(2, { message: "กรุณากรอกชื่อ-นามสกุล" }).max(100),
  email: z.string().trim().email({ message: "อีเมลไม่ถูกต้อง" }).max(255),
  password: z.string().min(6, { message: "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร" }).max(72),
});

const newPasswordSchema = z
  .object({
    password: z.string().min(6, { message: "รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร" }).max(72),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "รหัสผ่านทั้งสองช่องไม่ตรงกัน",
  });

const Auth = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading: authLoading } = useAuth();
  const [tab, setTab] = useState<"signin" | "signup" | "forgot">("signin");
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  const from = (location.state as { from?: string } | null)?.from ?? "/";

  // Detect password recovery callback or expired link error in URL hash
  useEffect(() => {
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const hashError = hashParams.get("error_code") || hashParams.get("error");
    const hashType = hashParams.get("type");

    if (hashError) {
      if (hashError === "otp_expired") {
        setError("ลิงก์รีเซ็ตรหัสผ่านหมดอายุหรือถูกใช้งานไปแล้ว กรุณากดขอลิงก์ใหม่ด้านล่าง");
      } else {
        setError(hashParams.get("error_description") || "ไม่สามารถยืนยันลิงก์รีเซ็ตรหัสผ่านได้");
      }
      setTab("forgot");
    } else if (hashType === "recovery") {
      setRecoveryMode(true);
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setRecoveryMode(true);
        setError(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!authLoading && user && !recoveryMode) {
      navigate(from, { replace: true });
    }
  }, [user, authLoading, recoveryMode, navigate, from]);

  const handleSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);
    const formData = new FormData(e.currentTarget);
    const parsed = signInSchema.safeParse({
      email: formData.get("email"),
      password: formData.get("password"),
    });
    if (!parsed.success) {
      setError(parsed.error.errors[0].message);
      return;
    }
    setLoading(true);
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });
    setLoading(false);
    if (signInError) {
      setError(
        signInError.message === "Invalid login credentials"
          ? "อีเมลหรือรหัสผ่านไม่ถูกต้อง"
          : signInError.message,
      );
      return;
    }
    toast.success("เข้าสู่ระบบสำเร็จ");
  };

  const handleSignUp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);
    const formData = new FormData(e.currentTarget);
    const parsed = signUpSchema.safeParse({
      fullName: formData.get("fullName"),
      email: formData.get("email"),
      password: formData.get("password"),
    });
    if (!parsed.success) {
      setError(parsed.error.errors[0].message);
      return;
    }
    setLoading(true);
    const { error: signUpError } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        emailRedirectTo: `${window.location.origin}/`,
        data: { full_name: parsed.data.fullName },
      },
    });
    setLoading(false);
    if (signUpError) {
      setError(
        signUpError.message.includes("already registered")
          ? "อีเมลนี้ถูกใช้งานแล้ว กรุณาเข้าสู่ระบบ"
          : signUpError.message,
      );
      return;
    }
    toast.success("สมัครสมาชิกสำเร็จ! กรุณาตรวจสอบอีเมลเพื่อยืนยันบัญชี");
    setTab("signin");
  };

  const handleForgotPassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);
    const formData = new FormData(e.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const emailCheck = z.string().email({ message: "กรุณากรอกอีเมลให้ถูกต้อง" }).safeParse(email);
    if (!emailCheck.success) {
      setError(emailCheck.error.errors[0].message);
      return;
    }

    setLoading(true);
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth`,
    });
    setLoading(false);

    if (resetError) {
      setError(resetError.message);
      return;
    }
    setInfoMessage(
      `ส่งลิงก์รีเซ็ตรหัสผ่านไปที่ ${email} แล้ว กรุณาเปิดอีเมลล่าสุดแล้วคลิกลิงก์ภายในไม่กี่นาที`,
    );
    toast.success("ส่งลิงก์รีเซ็ตรหัสผ่านเข้าอีเมลแล้ว");
  };

  const handleUpdatePassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);
    const parsed = newPasswordSchema.safeParse({
      password: formData.get("password"),
      confirmPassword: formData.get("confirmPassword"),
    });
    if (!parsed.success) {
      setError(parsed.error.errors[0].message);
      return;
    }

    setLoading(true);
    const { error: updateErr } = await supabase.auth.updateUser({
      password: parsed.data.password,
    });
    setLoading(false);

    if (updateErr) {
      setError("เปลี่ยนรหัสผ่านไม่สำเร็จ: " + updateErr.message);
      return;
    }

    toast.success("ตั้งรหัสผ่านใหม่เรียบร้อยแล้ว!");
    setRecoveryMode(false);
    window.history.replaceState(null, "", "/auth");
    navigate("/admin", { replace: true });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary via-background to-secondary/50 flex flex-col">
      <div className="container py-4">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-base"
        >
          <ArrowLeft className="h-4 w-4" /> กลับสู่หน้าแรก
        </Link>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md">
          <div className="text-center mb-6">
            <div className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-gradient-primary shadow-md ring-2 ring-accent/40 mb-3">
              {recoveryMode ? (
                <KeyRound className="h-7 w-7 text-accent" />
              ) : (
                <ShieldCheck className="h-7 w-7 text-accent" />
              )}
            </div>
            <h1 className="font-display text-2xl font-bold text-foreground">
              {SITE_INFO.villageName}
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              {recoveryMode
                ? "ตั้งรหัสผ่านใหม่สำหรับบัญชีของคุณ"
                : "ระบบสำหรับเจ้าหน้าที่และผู้ดูแลเว็บไซต์"}
            </p>
          </div>

          {recoveryMode ? (
            <Card className="shadow-lg rounded-2xl">
              <CardHeader>
                <CardTitle className="text-lg">ตั้งรหัสผ่านใหม่</CardTitle>
                <CardDescription>กรอกรหัสผ่านใหม่ที่ต้องการใช้งาน (อย่างน้อย 6 ตัวอักษร)</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleUpdatePassword} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="new-password">รหัสผ่านใหม่</Label>
                    <Input
                      id="new-password"
                      name="password"
                      type="password"
                      required
                      minLength={6}
                      autoComplete="new-password"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirm-password">ยืนยันรหัสผ่านใหม่</Label>
                    <Input
                      id="confirm-password"
                      name="confirmPassword"
                      type="password"
                      required
                      minLength={6}
                      autoComplete="new-password"
                    />
                  </div>
                  {error && (
                    <Alert variant="destructive">
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}
                  <Button type="submit" variant="royal" className="w-full" disabled={loading}>
                    {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                    บันทึกรหัสผ่านใหม่
                  </Button>
                </form>
              </CardContent>
            </Card>
          ) : (
            <Card className="shadow-lg rounded-2xl">
              <Tabs
                value={tab === "forgot" ? "signin" : tab}
                onValueChange={(v) => {
                  setTab(v as "signin" | "signup");
                  setError(null);
                  setInfoMessage(null);
                }}
              >
                <CardHeader className="pb-2">
                  <TabsList className="grid grid-cols-2 w-full">
                    <TabsTrigger value="signin">เข้าสู่ระบบ</TabsTrigger>
                    <TabsTrigger value="signup">สมัครสมาชิก</TabsTrigger>
                  </TabsList>
                </CardHeader>

                <TabsContent value="signin">
                  {tab === "forgot" ? (
                    <>
                      <CardHeader className="pt-2">
                        <CardTitle className="text-lg">ลืมรหัสผ่าน</CardTitle>
                        <CardDescription>
                          กรอกอีเมลแอดมินของคุณเพื่อรับลิงก์ตั้งรหัสผ่านใหม่ทางอีเมล
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <form onSubmit={handleForgotPassword} className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="forgot-email">อีเมล</Label>
                            <Input
                              id="forgot-email"
                              name="email"
                              type="email"
                              required
                              autoComplete="email"
                              placeholder="you@example.com"
                            />
                          </div>
                          {error && (
                            <Alert variant="destructive">
                              <AlertDescription>{error}</AlertDescription>
                            </Alert>
                          )}
                          {infoMessage && (
                            <Alert>
                              <AlertDescription>{infoMessage}</AlertDescription>
                            </Alert>
                          )}
                          <Button type="submit" variant="royal" className="w-full" disabled={loading}>
                            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                            ส่งลิงก์รีเซ็ตรหัสผ่าน
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            className="w-full"
                            onClick={() => {
                              setTab("signin");
                              setError(null);
                              setInfoMessage(null);
                            }}
                          >
                            กลับไปหน้าเข้าสู่ระบบ
                          </Button>
                        </form>
                      </CardContent>
                    </>
                  ) : (
                    <>
                      <CardHeader className="pt-2">
                        <CardTitle className="text-lg">เข้าสู่ระบบ</CardTitle>
                        <CardDescription>กรอกอีเมลและรหัสผ่านของคุณ</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <form onSubmit={handleSignIn} className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="signin-email">อีเมล</Label>
                            <Input
                              id="signin-email"
                              name="email"
                              type="email"
                              required
                              autoComplete="email"
                              placeholder="you@example.com"
                            />
                          </div>
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <Label htmlFor="signin-password">รหัสผ่าน</Label>
                              <button
                                type="button"
                                onClick={() => {
                                  setTab("forgot");
                                  setError(null);
                                  setInfoMessage(null);
                                }}
                                className="text-xs font-medium text-primary hover:underline"
                              >
                                ลืมรหัสผ่าน?
                              </button>
                            </div>
                            <Input
                              id="signin-password"
                              name="password"
                              type="password"
                              required
                              autoComplete="current-password"
                            />
                          </div>
                          {error && (
                            <Alert variant="destructive">
                              <AlertDescription>{error}</AlertDescription>
                            </Alert>
                          )}
                          <Button type="submit" variant="royal" className="w-full" disabled={loading}>
                            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                            เข้าสู่ระบบ
                          </Button>
                        </form>
                      </CardContent>
                    </>
                  )}
                </TabsContent>

                <TabsContent value="signup">
                  <CardHeader className="pt-2">
                    <CardTitle className="text-lg">สมัครสมาชิก</CardTitle>
                    <CardDescription>สร้างบัญชีใหม่เพื่อใช้งานระบบ</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleSignUp} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="signup-name">ชื่อ-นามสกุล</Label>
                        <Input id="signup-name" name="fullName" type="text" required placeholder="สมชาย ใจดี" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="signup-email">อีเมล</Label>
                        <Input id="signup-email" name="email" type="email" required autoComplete="email" placeholder="you@example.com" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="signup-password">รหัสผ่าน</Label>
                        <Input id="signup-password" name="password" type="password" required autoComplete="new-password" minLength={6} />
                        <p className="text-xs text-muted-foreground">อย่างน้อย 6 ตัวอักษร</p>
                      </div>
                      {error && (
                        <Alert variant="destructive">
                          <AlertDescription>{error}</AlertDescription>
                        </Alert>
                      )}
                      <Button type="submit" variant="royal" className="w-full" disabled={loading}>
                        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                        สมัครสมาชิก
                      </Button>
                    </form>
                  </CardContent>
                </TabsContent>
              </Tabs>
            </Card>
          )}

          <p className="text-center text-xs text-muted-foreground mt-6">
            หากเป็นประชาชนทั่วไป สามารถใช้งานเว็บไซต์ได้โดยไม่ต้องล็อกอิน
          </p>
        </div>
      </div>
    </div>
  );
};

export default Auth;
