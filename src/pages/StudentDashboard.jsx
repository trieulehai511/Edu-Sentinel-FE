import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../config';
import { Layout, Menu, Card, Row, Col, Button, Tag, Avatar, Space, Select } from 'antd';
import {
    LogoutOutlined,
    BookOutlined,
    UserOutlined,
    DashboardOutlined,
    PlusCircleOutlined,
    HistoryOutlined,
    AreaChartOutlined,
    PlayCircleOutlined
} from '@ant-design/icons';

const { Header, Sider, Content } = Layout;

export default function StudentDashboard({ token, onLogout }) {
    const navigate = useNavigate();
    const [homeworks, setHomeworks] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [selectedSubject, setSelectedSubject] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchSubjects = async () => {
            try {
                const res = await axios.get(`${API_BASE_URL}/subject`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setSubjects(res.data.result || []);
            } catch (err) {
                console.error("Fetch Subjects Error:", err);
            }
        };
        fetchSubjects();
    }, [token]);

    useEffect(() => {
        const fetchHomeworks = async () => {
            if (!token) return;
            setLoading(true);
            try {
                const res = await axios.get(`${API_BASE_URL}/homework`, {
                    params: { subjectId: selectedSubject },
                    headers: { Authorization: `Bearer ${token}` }
                });

                // Handle both legacy array and new paginated Page object
                const data = res.data.result;
                const list = Array.isArray(data) ? data : (data?.content || []);
                setHomeworks(list);
            } catch (err) {
                console.error("HomePage Error Detail:", err.response?.data || err.message);
                // message.error(`Không tải được danh sách: ${err.response?.data?.message || err.message}`);
            } finally {
                setLoading(false);
            }
        };
        fetchHomeworks();
    }, [token, selectedSubject]);

    return (
        <Layout style={{ minHeight: '100vh' }}>
            <Sider theme="light" width={240} className="shadow-md">
                <div style={{ padding: '24px', textAlign: 'center' }}>
                    <div style={{ fontSize: '2rem', marginBottom: '8px' }}>🛡️</div>
                    <h2 style={{ fontSize: '1.2rem', margin: 0 }}>Edu Sentinel</h2>
                </div>
                <Menu
                    mode="inline"
                    defaultSelectedKeys={['1']}
                    style={{ borderRight: 0, marginTop: '16px' }}
                    onClick={({ key }) => {
                        if (key === '2') navigate('/history');
                    }}
                    items={[
                        { key: '1', icon: <DashboardOutlined />, label: 'Bảng điều khiển' },
                        { key: '2', icon: <HistoryOutlined />, label: 'Lịch sử thi' },
                        { key: '3', icon: <UserOutlined />, label: 'Hồ sơ cá nhân' },
                    ]}
                />
            </Sider>

            <Layout>
                <Header style={{ background: '#fff', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }} className="shadow-sm">
                    <h3 style={{ margin: 0 }}>Chào mừng trở lại! 👋</h3>
                    <Space size="middle">
                        <Avatar style={{ backgroundColor: '#4f46e5' }} icon={<UserOutlined />} />
                        <Button
                            type="text"
                            danger
                            icon={<LogoutOutlined />}
                            onClick={onLogout}
                        >
                            Đăng xuất
                        </Button>
                    </Space>
                </Header>

                <Content style={{ padding: '32px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                        <div>
                            <h1 style={{ margin: 0, fontSize: '2rem' }}>🎓 Danh sách kỳ thi</h1>
                            <p style={{ color: 'var(--text-muted)' }}>Bạn có {homeworks.length} bài tập đang chờ thực hiện</p>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <span style={{ fontWeight: 500 }}>Lọc môn học:</span>
                            <Select
                                placeholder="Tất cả môn học"
                                style={{ width: 220 }}
                                allowClear
                                onChange={(val) => setSelectedSubject(val)}
                            >
                                {subjects.map(sub => (
                                    <Select.Option key={sub.id} value={sub.id}>{sub.name}</Select.Option>
                                ))}
                            </Select>
                        </div>
                    </div>

                    <Row gutter={[24, 24]}>
                        {loading ? (
                            Array(6).fill(0).map((_, i) => (
                                <Col xs={24} sm={12} lg={8} key={i}>
                                    <Card loading={true} style={{ borderRadius: '12px' }} />
                                </Col>
                            ))
                        ) : !Array.isArray(homeworks) || homeworks.length === 0 ? (
                            <Col span={24}>
                                <Card style={{ textAlign: 'center', padding: '40px', borderRadius: '12px' }}>
                                    <BookOutlined style={{ fontSize: '3rem', color: '#cbd5e1', marginBottom: '16px' }} />
                                    <p style={{ fontSize: '1.1rem', color: '#64748b' }}>Chưa có bài tập nào.</p>
                                </Card>
                            </Col>
                        ) : (
                            homeworks.map(item => (
                                <Col xs={24} sm={12} lg={8} key={item.id}>
                                    <Card
                                        hoverable
                                        className="card-premium"
                                        cover={
                                            <div style={{
                                                height: '140px',
                                                background: 'linear-gradient(135deg, #e0e7ff 0%, #f1f5f9 100%)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                fontSize: '3rem'
                                            }}>
                                                📚
                                            </div>
                                        }
                                        actions={[
                                            <div style={{ display: 'flex', gap: '8px', padding: '0 12px' }}>
                                                <Button
                                                    type="primary"
                                                    icon={<PlayCircleOutlined />}
                                                    style={{ flex: 1, borderRadius: '6px', backgroundColor: '#4f46e5' }}
                                                    onClick={() => navigate(`/exam/${item.id}`)}
                                                >
                                                    Làm bài
                                                </Button>
                                                <Button
                                                    icon={<AreaChartOutlined />}
                                                    style={{ flex: 1, borderRadius: '6px' }}
                                                    onClick={() => navigate(`/homework-results/${item.id}`)}
                                                >
                                                    Kết quả
                                                </Button>
                                            </div>
                                        ]}
                                    >
                                        <Card.Meta
                                            title={item.title}
                                            description={
                                                <Space direction="vertical" style={{ width: '100%', marginTop: '8px' }}>
                                                    <Tag color="blue">{item.subjectName || 'Chung'}</Tag>
                                                    <div style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
                                                        Thời gian: 45 phút | 10 câu hỏi
                                                    </div>
                                                </Space>
                                            }
                                        />
                                    </Card>
                                </Col>
                            ))
                        )}
                    </Row>
                </Content>
            </Layout>
        </Layout>
    );
}
