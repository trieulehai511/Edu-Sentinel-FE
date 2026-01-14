import React, { useState } from 'react';
import { Form, Input, Button, message, Typography, Divider, Radio } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined, IdcardOutlined, GoogleOutlined, GithubOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../config';

const { Title, Text, Link } = Typography;

export const RegisterPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values) => {
    if (values.password !== values.repeatPassword) {
      message.error("Mật khẩu nhập lại không khớp!");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/auth/register`, {
        username: values.username,
        password: values.password,
        repeatPassword: values.repeatPassword,
        fullName: values.fullName,
        email: values.email,
        role: values.role
      });

      if (response.data.code === 1000) {
        message.success("Đăng ký thành công! Hãy đăng nhập ngay ✨");
        navigate('/login');
      } else {
        message.error(response.data.message);
      }
    } catch (error) {
      console.error(error);
      message.error("Đăng ký thất bại! Vui lòng thử lại.");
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

        <div style={{ width: '100%', maxWidth: '480px', paddingTop: '20px' }}>
          <div style={{ marginBottom: '24px' }}>
            <Title level={2} style={{ marginBottom: '8px', color: '#1e293b' }}>Tạo tài khoản mới</Title>
            <Text type="secondary" style={{ fontSize: '16px' }}>Bắt đầu hành trình chinh phục tri thức.</Text>
          </div>

          <Form
            name="register"
            onFinish={onFinish}
            layout="vertical"
            size="large"
            scrollToFirstError
          >
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0' }}>
              <Form.Item
                name="fullName"
                label={<span style={{ fontWeight: 500 }}>Họ và tên</span>}
                rules={[{ required: true, message: 'Vui lòng nhập họ tên!' }]}
              >
                <Input
                  prefix={<IdcardOutlined style={{ color: '#94a3b8' }} />}
                  placeholder="Nguyễn Văn A"
                  style={{ borderRadius: '8px' }}
                />
              </Form.Item>

              <Form.Item
                name="email"
                label={<span style={{ fontWeight: 500 }}>Email cá nhân</span>}
                rules={[
                  { type: 'email', message: 'Email không hợp lệ!' },
                  { required: true, message: 'Vui lòng nhập email!' }
                ]}
              >
                <Input
                  prefix={<MailOutlined style={{ color: '#94a3b8' }} />}
                  placeholder="example@gmail.com"
                  style={{ borderRadius: '8px' }}
                />
              </Form.Item>

              <Form.Item
                name="role"
                initialValue="STUDENT"
                style={{ marginBottom: '24px' }}
              >
                <div style={{ display: 'flex', gap: '16px' }}>
                  <div
                    onClick={() => {
                      // Logic handled by Form.Item updates or state, 
                      // simpler to use Radio.Group or Segmented. 
                      // Let's use Antd Radio.Group for clear choice.
                    }}
                  />
                  {/* Actually, let's just use Radio.Group inside Form.Item */}
                  <Radio.Group buttonStyle="solid" size="large" style={{ width: '100%' }}>
                    <Radio.Button value="STUDENT" style={{ width: '50%', textAlign: 'center' }}>
                      👨‍🎓 Học sinh
                    </Radio.Button>
                    <Radio.Button value="SUPERVISE" style={{ width: '50%', textAlign: 'center' }}>
                      👪 Phụ huynh
                    </Radio.Button>
                  </Radio.Group>
                </div>
              </Form.Item>

              <Form.Item
                name="username"
                label={<span style={{ fontWeight: 500 }}>Tên đăng nhập</span>}
                rules={[{ required: true, message: 'Vui lòng nhập tên đăng nhập!' }]}
                style={{ marginBottom: '24px' }}
              >
                <Input
                  prefix={<UserOutlined style={{ color: '#94a3b8' }} />}
                  placeholder="user123"
                  style={{ borderRadius: '8px' }}
                />
              </Form.Item>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <Form.Item
                  name="password"
                  label={<span style={{ fontWeight: 500 }}>Mật khẩu</span>}
                  rules={[{ required: true, message: 'Vui lòng nhập mật khẩu!' }]}
                >
                  <Input.Password
                    prefix={<LockOutlined style={{ color: '#94a3b8' }} />}
                    placeholder="••••••••"
                    style={{ borderRadius: '8px' }}
                  />
                </Form.Item>

                <Form.Item
                  name="repeatPassword"
                  label={<span style={{ fontWeight: 500 }}>Xác nhận</span>}
                  dependencies={['password']}
                  rules={[
                    { required: true, message: 'Vui lòng xác nhận!' },
                    ({ getFieldValue }) => ({
                      validator(_, value) {
                        if (!value || getFieldValue('password') === value) {
                          return Promise.resolve();
                        }
                        return Promise.reject(new Error('Mật khẩu không khớp!'));
                      },
                    }),
                  ]}
                >
                  <Input.Password
                    prefix={<LockOutlined style={{ color: '#94a3b8' }} />}
                    placeholder="••••••••"
                    style={{ borderRadius: '8px' }}
                  />
                </Form.Item>
              </div>
            </div>

            <Form.Item style={{ marginTop: '8px' }}>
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
                  backgroundColor: '#10b981',
                  boxShadow: '0 4px 12px rgba(16, 185, 129, 0.2)'
                }}
              >
                Đăng ký tài khoản
              </Button>
            </Form.Item>
          </Form>

          <Divider plain><Text type="secondary" style={{ fontSize: '13px' }}>HOẶC ĐĂNG KÝ VỚI</Text></Divider>

          <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
            <Button block icon={<GoogleOutlined />} style={{ height: '44px', borderRadius: '8px' }}>Google</Button>
            <Button block icon={<GithubOutlined />} style={{ height: '44px', borderRadius: '8px' }}>GitHub</Button>
          </div>

          <div style={{ textAlign: 'center' }}>
            <Text>Đã có tài khoản? </Text>
            <Link onClick={() => navigate('/login')} style={{ color: '#10b981', fontWeight: 600 }}>Đăng nhập ngay</Link>
          </div>
        </div>
      </div>

      {/* Right Side - Branding */}
      <div className="hidden-mobile" style={{
        flex: 1.2,
        background: 'linear-gradient(135deg, #10b981 0%, #0ea5e9 100%)',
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
          top: '20%',
          right: '-10%',
          width: '600px',
          height: '600px',
          borderRadius: '50%',
          background: 'rgba(255, 255, 255, 0.1)',
          filter: 'blur(100px)'
        }} />
        <div style={{
          position: 'absolute',
          bottom: '-10%',
          left: '10%',
          width: '400px',
          height: '400px',
          borderRadius: '50%',
          background: 'rgba(255, 255, 255, 0.1)',
          filter: 'blur(80px)'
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
            📝
          </div>
          <Title style={{ color: 'white', fontSize: '42px', marginBottom: '16px', fontWeight: 800 }}>Tham gia cùng chúng tôi</Title>
          <Text style={{ color: 'rgba(255, 255, 255, 0.9)', fontSize: '20px', lineHeight: 1.6, display: 'block', marginBottom: '40px' }}>
            Kết nối với cộng đồng học tập năng động. Truy cập hàng ngàn tài liệu và bài thi chất lượng cao ngay hôm nay.
          </Text>

          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '16px',
            width: '100%'
          }}>
            {[
              { icon: '🚀', title: 'Tốc độ cao', desc: 'Trải nghiệm mượt mà' },
              { icon: '🔒', title: 'Bảo mật', desc: 'An toàn dữ liệu tuyệt đối' },
              { icon: '📚', title: 'Đa dạng', desc: 'Kho đề thi phong phú' },
              { icon: '💡', title: 'Thông minh', desc: 'Gợi ý lộ trình học tập' }
            ].map(item => (
              <div key={item.title} style={{
                background: 'rgba(255, 255, 255, 0.15)',
                padding: '20px',
                borderRadius: '12px',
                textAlign: 'left',
                backdropFilter: 'blur(10px)'
              }}>
                <div style={{ fontSize: '24px', marginBottom: '8px' }}>{item.icon}</div>
                <div style={{ fontSize: '16px', fontWeight: 700 }}>{item.title}</div>
                <div style={{ fontSize: '13px', code: 'rgba(255,255,255,0.8)' }}>{item.desc}</div>
              </div>
            ))}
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
};
