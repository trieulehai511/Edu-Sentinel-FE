import axios from 'axios';
import React, { useEffect, useState } from 'react'
import { API_BASE_URL } from '../config';
import { Table, Tag, Button, Card, message, Layout, Menu, Space, Avatar, Typography } from 'antd';
import { useNavigate } from 'react-router-dom';
import {
    TrophyOutlined,
    ArrowLeftOutlined,
    DashboardOutlined,
    HistoryOutlined,
    UserOutlined,
    LogoutOutlined,
    EyeOutlined
} from '@ant-design/icons';

const { Header, Sider, Content } = Layout;
const { Title, Text } = Typography;

function HistoryPage({ token, onLogout }) {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchHistory = async () => {
            if (!token) return;
            setLoading(true);
            try {
                const res = await axios.get(`${API_BASE_URL}/submissions/my-history`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                const data = res.data.result;
                const list = Array.isArray(data) ? data : (data?.content || []);
                setHistory(list);
            } catch (err) {
                message.error(`Lỗi tải lịch sử: ${err.response?.data?.message || err.message}`);
            } finally {
                setLoading(false);
            }
        };
        fetchHistory();
    }, [token]);

    const columns = [
        {
            title: 'Kỳ thi',
            dataIndex: 'homeworkTitle',
            key: 'homeworkTitle',
            render: (text) => <Text strong style={{ fontSize: '1rem' }}>{text}</Text>
        },
        {
            title: 'Kết quả',
            dataIndex: 'score',
            key: 'score',
            align: 'center',
            render: (score) => {
                let color = score >= 8 ? '#10b981' : (score >= 5 ? '#3b82f6' : '#ef4444');
                return (
                    <Tag
                        color={color}
                        style={{
                            fontSize: 14,
                            padding: '4px 12px',
                            borderRadius: '6px',
                            fontWeight: 600,
                            border: 'none'
                        }}
                    >
                        {score} điểm
                    </Tag>
                );
            }
        },
        {
            title: 'Ngày thực hiện',
            dataIndex: 'submittedAt',
            key: 'submittedAt',
            render: (date) => <Text type="secondary">{new Date(date).toLocaleString('vi-VN')}</Text>
        },
        {
            title: 'Thao tác',
            key: 'action',
            align: 'right',
            render: (_, record) => (
                <Button
                    type="primary"
                    ghost
                    icon={<EyeOutlined />}
                    onClick={() => navigate(`/history/${record.id}`)}
                    style={{ borderRadius: '6px' }}
                >
                    Chi tiết
                </Button>
            )
        }
    ];

    return (
        <Layout style={{ minHeight: '100vh' }}>
            <Sider theme="light" width={240} className="shadow-md">
                <div style={{ padding: '24px', textAlign: 'center' }}>
                    <div style={{ fontSize: '2rem', marginBottom: '8px' }}>🛡️</div>
                    <h2 style={{ fontSize: '1.2rem', margin: 0 }}>Edu Sentinel</h2>
                </div>
                <Menu
                    mode="inline"
                    defaultSelectedKeys={['2']}
                    style={{ borderRight: 0, marginTop: '16px' }}
                    onClick={({ key }) => {
                        if (key === '1') navigate('/');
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
                    <Button
                        type="text"
                        icon={<ArrowLeftOutlined />}
                        onClick={() => navigate('/')}
                    >
                        Quay lại Dashboard
                    </Button>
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
                    <div style={{ marginBottom: '32px' }}>
                        <Title level={2}>
                            <TrophyOutlined style={{ color: '#f59e0b', marginRight: '12px' }} />
                            Lịch sử học tập
                        </Title>
                        <Text type="secondary">Xem lại quá trình và kết quả rèn luyện của bạn</Text>
                    </div>

                    <Card className="shadow-lg radius-lg" borderless style={{ borderRadius: '12px' }}>
                        <Table
                            loading={loading}
                            dataSource={Array.isArray(history) ? history : []}
                            columns={columns}
                            rowKey="id"
                            pagination={{ pageSize: 8 }}
                            locale={{ emptyText: 'Chưa có dữ liệu bài thi' }}
                            style={{ borderRadius: '8px', overflow: 'hidden' }}
                        />
                    </Card>
                </Content>
            </Layout>
        </Layout>
    );
}

export default HistoryPage;