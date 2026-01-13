import React, { useState } from 'react';
import { Form, Input, Button, Checkbox, message, Typography, Space, Divider } from 'antd';
import { UserOutlined, LockOutlined, GoogleOutlined, GithubOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../config';

const { Title, Text, Link } = Typography;

function LoginPage({ onLoginSuccess }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/auth/login`, {
        username: values.username,
        password: values.password
      });

      if (response.data.code === 1000) {
        message.success("Chào mừng trở lại! 🚀");
        onLoginSuccess(response.data.result.token);
        navigate('/');
      } else {
        message.error(response.data.message);
      }
    } catch (error) {
      console.error(error);
      message.error("Đăng nhập thất bại! Vui lòng kiểm tra lại thông tin.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', overflow: 'hidden' }}>
      {/* Left Side - Form */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '40px',
        backgroundColor: '#fff',
        position: 'relative'
      }}>
        {/* Decorative elements */}
        <div style={{ position: 'absolute', top: '40px', left: '40px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ fontSize: '24px' }}>🛡️</div>
          <Text strong style={{ fontSize: '18px', color: '#1e293b' }}>Edu Sentinel</Text>
        </div>

        <div style={{ width: '100%', maxWidth: '420px' }}>
          <div style={{ marginBottom: '32px' }}>
            <Title level={2} style={{ marginBottom: '8px', color: '#1e293b' }}>Đăng nhập</Title>
            <Text type="secondary" style={{ fontSize: '16px' }}>Chào mừng trở lại! Vui lòng nhập thông tin của bạn.</Text>
          </div>

          <Form
            name="login"
            initialValues={{ remember: true }}
            onFinish={onFinish}
            layout="vertical"
            size="large"
          >
            <Form.Item
              name="username"
              label={<span style={{ fontWeight: 500 }}>Tên đăng nhập</span>}
              rules={[{ required: true, message: 'Vui lòng nhập tên đăng nhập!' }]}
            >
              <Input
                prefix={<UserOutlined style={{ color: '#94a3b8' }} />}
                placeholder="Nhập username..."
                style={{ borderRadius: '8px', padding: '10px 14px' }}
              />
            </Form.Item>

            <Form.Item
              name="password"
              label={<span style={{ fontWeight: 500 }}>Mật khẩu</span>}
              rules={[{ required: true, message: 'Vui lòng nhập mật khẩu!' }]}
            >
              <Input.Password
                prefix={<LockOutlined style={{ color: '#94a3b8' }} />}
                placeholder="••••••••"
                style={{ borderRadius: '8px', padding: '10px 14px' }}
              />
            </Form.Item>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
              <Form.Item name="remember" valuePropName="checked" noStyle>
                <Checkbox>Ghi nhớ đăng nhập</Checkbox>
              </Form.Item>
              <Link href="#" style={{ color: '#4f46e5', fontWeight: 500 }}>Quên mật khẩu?</Link>
            </div>

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                block
                style={{
                  height: '48px',
                  borderRadius: '8px',
                  fontSize: '16px',
                  fontWeight: 600,
                  backgroundColor: '#4f46e5',
                  boxShadow: '0 4px 12px rgba(79, 70, 229, 0.2)'
                }}
              >
                Đăng nhập
              </Button>
            </Form.Item>
          </Form>

          <Divider plain><Text type="secondary" style={{ fontSize: '13px' }}>HOẶC TIẾP TỤC VỚI</Text></Divider>

          <div style={{ display: 'flex', gap: '16px', marginBottom: '32px' }}>
            <Button block icon={<GoogleOutlined />} style={{ height: '44px', borderRadius: '8px' }}>Google</Button>
            <Button block icon={<GithubOutlined />} style={{ height: '44px', borderRadius: '8px' }}>GitHub</Button>
          </div>

          <div style={{ textAlign: 'center' }}>
            <Text>Bạn chưa có tài khoản? </Text>
            <Link onClick={() => navigate('/register')} style={{ color: '#4f46e5', fontWeight: 600 }}>Tạo tài khoản mới</Link>
          </div>
        </div>

        <div style={{ position: 'absolute', bottom: '24px', color: '#94a3b8', fontSize: '13px' }}>
          © 2024 Edu Sentinel. All rights reserved.
        </div>
      </div>

      {/* Right Side - Branding */}
      <div className="hidden-mobile" style={{
        flex: 1.2,
        background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '60px',
        color: 'white',
        overflow: 'hidden'
      }}>
        {/* Animated Background Circles */}
        <div style={{
          position: 'absolute',
          top: '-10%',
          right: '-10%',
          width: '500px',
          height: '500px',
          borderRadius: '50%',
          background: 'rgba(255, 255, 255, 0.1)',
          filter: 'blur(80px)'
        }} />
        <div style={{
          position: 'absolute',
          bottom: '-10%',
          left: '-10%',
          width: '400px',
          height: '400px',
          borderRadius: '50%',
          background: 'rgba(255, 255, 255, 0.1)',
          filter: 'blur(60px)'
        }} />

        <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', maxWidth: '480px' }}>
          <div style={{
            fontSize: '80px',
            marginBottom: '24px',
            background: 'rgba(255, 255, 255, 0.2)',
            width: '140px',
            height: '140px',
            borderRadius: '24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 32px',
            backdropFilter: 'blur(10px)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)'
          }}>
            🛡️
          </div>
          <Title style={{ color: 'white', fontSize: '42px', marginBottom: '16px', fontWeight: 800 }}>Edu Sentinel</Title>
          <Text style={{ color: 'rgba(255, 255, 255, 0.9)', fontSize: '20px', lineHeight: 1.6, display: 'block', marginBottom: '40px' }}>
            Nền tảng thi trắc nghiệm trực tuyến hàng đầu. Đánh giá kiến thức, theo dõi tiến độ và chinh phục mọi kỳ thi.
          </Text>

          <div style={{
            display: 'flex',
            gap: '24px',
            justifyContent: 'center',
            background: 'rgba(255, 255, 255, 0.1)',
            padding: '24px',
            borderRadius: '16px',
            backdropFilter: 'blur(10px)'
          }}>
            <div>
              <div style={{ fontSize: '24px', fontWeight: 700 }}>10k+</div>
              <div style={{ fontSize: '13px', code: 'rgba(255,255,255,0.7)' }}>Người dùng</div>
            </div>
            <div style={{ width: '1px', background: 'rgba(255,255,255,0.2)' }}></div>
            <div>
              <div style={{ fontSize: '24px', fontWeight: 700 }}>1M+</div>
              <div style={{ fontSize: '13px', code: 'rgba(255,255,255,0.7)' }}>Bài thi</div>
            </div>
            <div style={{ width: '1px', background: 'rgba(255,255,255,0.2)' }}></div>
            <div>
              <div style={{ fontSize: '24px', fontWeight: 700 }}>4.8</div>
              <div style={{ fontSize: '13px', code: 'rgba(255,255,255,0.7)' }}>Đánh giá</div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .hidden-mobile {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}

export default LoginPage;
