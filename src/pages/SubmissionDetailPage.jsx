import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../config';
import { Card, Radio, Tag, Button, Spin, message, Typography, Space, Divider, Layout, Avatar } from 'antd';
import {
    ArrowLeftOutlined,
    CheckCircleOutlined,
    CloseCircleOutlined,
    QuestionCircleOutlined,
    TrophyOutlined,
    UserOutlined
} from '@ant-design/icons';
import ExamResultDetail from '../components/ExamResultDetail';

import { parseJwt } from '../utils/auth';

const { Header, Sider, Content } = Layout;
const { Title, Text } = Typography;

function SubmissionDetailPage({ token, onLogout }) {
    const { id } = useParams();
    const navigate = useNavigate();
    const [detail, setDetail] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchDetail = async () => {
            if (!id || !token) return;
            setLoading(true);
            try {
                const decoded = parseJwt(token);
                const role = decoded ? decoded.scope : null;
                // Nếu là Phụ huynh (SUPERVISE) thì dùng /guardian/submission (số ít)
                // Nếu là Học sinh (STUDENT) thì dùng /submissions (số nhiều - như cũ)
                const endpoint = role === 'SUPERVISE' ? 'guardian/submission' : 'submissions';

                const res = await axios.get(`${API_BASE_URL}/${endpoint}/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setDetail(res.data.result);
            } catch (err) {
                console.error("Detail Error Detail:", err.response?.data || err.message);
                message.error(`Lỗi tải chi tiết: ${err.response?.data?.message || err.message}`);
            } finally {
                setLoading(false);
            }
        };
        fetchDetail();
    }, [id, token]);

    if (loading || !detail) return (
        <div className="flex-center" style={{ height: '100vh' }}>
            <div style={{ textAlign: 'center' }}>
                <Spin size="large" />
                <p style={{ marginTop: '16px', color: 'var(--text-muted)' }}>Đang chuẩn bị bảng điểm của bạn...</p>
            </div>
        </div>
    );

    return (
        <Layout style={{ minHeight: '100vh' }}>
            <Sider theme="light" width={80} collapsed={true} className="shadow-md">
                <div style={{ padding: '24px 0', textAlign: 'center' }}>
                    <div style={{ fontSize: '2rem' }}>🛡️</div>
                </div>
            </Sider>

            <Layout>
                <Header style={{ background: '#fff', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }} className="shadow-sm">
                    <Button
                        type="text"
                        icon={<ArrowLeftOutlined />}
                        onClick={() => navigate('/history')}
                        className="flex-center"
                    >
                        Quay lại lịch sử
                    </Button>
                    <Space size="middle">
                        <Avatar style={{ backgroundColor: '#4f46e5' }} icon={<UserOutlined />} />
                        <Button type="text" danger onClick={onLogout}>Đăng xuất</Button>
                    </Space>
                </Header>

                <Content style={{ padding: '40px 20px', background: '#f8fafc' }}>
                    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
                        <ExamResultDetail detail={detail} />

                        <div style={{ marginTop: '48px', textAlign: 'center' }}>
                            <Button
                                type="primary"
                                size="large"
                                icon={<TrophyOutlined />}
                                onClick={() => navigate('/history')}
                                style={{ borderRadius: '8px', padding: '0 40px', height: '48px' }}
                            >
                                Quay về bảng thành tích
                            </Button>
                        </div>
                    </div>
                </Content>
            </Layout>
        </Layout>
    );
}

export default SubmissionDetailPage;