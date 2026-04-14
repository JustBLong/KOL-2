import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Settings, Bell, Shield, User } from "lucide-react";

export default function SettingsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">系统设置</h1>
        <p className="text-gray-500 mt-1">管理您的账户和系统偏好</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                <User className="h-5 w-5 text-blue-600" />
              </div>
              <CardTitle>账户信息</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center py-2 border-b">
              <span className="text-gray-600">用户名</span>
              <span className="font-medium">Admin</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b">
              <span className="text-gray-600">邮箱</span>
              <span className="font-medium">admin@example.com</span>
            </div>
            <Button variant="outline" className="w-full">编辑资料</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                <Bell className="h-5 w-5 text-green-600" />
              </div>
              <CardTitle>通知设置</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center py-2 border-b">
              <span className="text-gray-600">邮件通知</span>
              <span className="text-green-600 font-medium">已开启</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b">
              <span className="text-gray-600">短信通知</span>
              <span className="text-gray-400 font-medium">已关闭</span>
            </div>
            <Button variant="outline" className="w-full">配置通知</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-purple-100 flex items-center justify-center">
                <Shield className="h-5 w-5 text-purple-600" />
              </div>
              <CardTitle>安全设置</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center py-2 border-b">
              <span className="text-gray-600">两步验证</span>
              <span className="text-green-600 font-medium">已启用</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b">
              <span className="text-gray-600">登录设备</span>
              <span className="font-medium">3 台设备</span>
            </div>
            <Button variant="outline" className="w-full">安全中心</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-orange-100 flex items-center justify-center">
                <Settings className="h-5 w-5 text-orange-600" />
              </div>
              <CardTitle>系统偏好</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center py-2 border-b">
              <span className="text-gray-600">语言</span>
              <span className="font-medium">简体中文</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b">
              <span className="text-gray-600">时区</span>
              <span className="font-medium">Asia/Shanghai</span>
            </div>
            <Button variant="outline" className="w-full">更多设置</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
