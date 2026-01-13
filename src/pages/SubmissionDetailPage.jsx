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
                const res = await axios.get(`${API_BASE_URL}/submissions/${id}`, {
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
                        <Card
                            className="radius-lg shadow-md"
                            style={{ marginBottom: '32px', border: 'none', background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)' }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'white' }}>
                                <div>
                                    <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
                                        Kỳ thi đã hoàn thành
                                    </Text>
                                    <Title level={1} style={{ color: 'white', margin: '8px 0 0 0', fontSize: '2rem' }}>{detail.homeworkTitle}</Title>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <div style={{
                                        background: 'rgba(255,255,255,0.2)',
                                        padding: '16px 24px',
                                        borderRadius: '16px',
                                        backdropFilter: 'blur(10px)',
                                        border: '1px solid rgba(255,255,255,0.3)'
                                    }}>
                                        <Text style={{ color: 'white', display: 'block', fontSize: '0.9rem' }}>ĐIỂM SỐ CỦA BẠN</Text>
                                        <Title level={2} style={{ color: 'white', margin: 0, fontSize: '2.5rem' }}>
                                            {detail.score} <small style={{ fontSize: '1rem', opacity: 0.8 }}>/ 10</small>
                                        </Title>
                                    </div>
                                </div>
                            </div>
                        </Card>

                        <div style={{ marginBottom: '24px' }}>
                            <Title level={4}>
                                <QuestionCircleOutlined style={{ marginRight: '8px', color: 'var(--primary)' }} />
                                Xem lại bài thi
                            </Title>
                        </div>

                        {detail.details.map((q, index) => {
                            // Defensive logic to detect correctness from server response
                            const serverIsCorrect = q.isCorrect ?? q.is_correct ?? q.correct;
                            const serverCorrectAns = q.correctAnswer ?? q.correct_answer ?? q.correctOption;

                            // fallback logic: compare selected vs correct if server field is missing
                            const isCorrect = serverIsCorrect !== undefined
                                ? serverIsCorrect
                                : (q.selectedOption && serverCorrectAns && q.selectedOption === serverCorrectAns);

                            const statusColor = isCorrect ? 'var(--secondary)' : 'var(--danger)';

                            return (
                                <Card
                                    key={q.questionId}
                                    className="radius-lg shadow-sm"
                                    style={{
                                        marginBottom: '24px',
                                        borderLeft: `6px solid ${statusColor}`,
                                    }}
                                >
                                    <div style={{ display: 'flex', gap: '20px' }}>
                                        <div style={{
                                            width: '32px',
                                            height: '32px',
                                            borderRadius: '8px',
                                            background: '#f1f5f9',
                                            color: '#64748b',
                                            fontWeight: 700,
                                            fontSize: '0.9rem'
                                        }} className="flex-center">
                                            {index + 1}
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                                                <Title level={5} style={{ margin: 0, fontSize: '1.15rem' }}>{q.question}</Title>
                                                {isCorrect
                                                    ? <Tag color="success" icon={<CheckCircleOutlined />} style={{ padding: '4px 12px', borderRadius: '4px' }}>ĐÚNG</Tag>
                                                    : <Tag color="error" icon={<CloseCircleOutlined />} style={{ padding: '4px 12px', borderRadius: '4px' }}>SAI</Tag>
                                                }
                                            </div>

                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                                {q.options.map(opt => {
                                                    const optionChar = opt.split('.')[0]?.trim();
                                                    const isSelected = q.selectedOption?.trim() === optionChar;
                                                    const isCorrectAns = serverCorrectAns?.trim() === optionChar;

                                                    let itemStyle = {
                                                        padding: '12px 16px',
                                                        borderRadius: '8px',
                                                        border: '1.5px solid #e2e8f0',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '12px',
                                                        transition: 'all 0.2s'
                                                    };

                                                    let icon = <div style={{ width: '18px', height: '18px', border: '1.5px solid #cbd5e1', borderRadius: '50%' }} />;

                                                    if (isSelected) {
                                                        itemStyle.borderColor = isCorrectAns ? 'var(--secondary)' : 'var(--danger)';
                                                        itemStyle.backgroundColor = isCorrectAns ? '#f0fdf4' : '#fef2f2';
                                                        icon = isCorrectAns
                                                            ? <CheckCircleOutlined style={{ color: 'var(--secondary)', fontSize: '18px' }} />
                                                            : <CloseCircleOutlined style={{ color: 'var(--danger)', fontSize: '18px' }} />;
                                                    } else if (isCorrectAns) {
                                                        itemStyle.borderColor = 'var(--secondary)';
                                                        itemStyle.borderStyle = 'dashed';
                                                        itemStyle.backgroundColor = '#f0fdf4';
                                                        icon = <CheckCircleOutlined style={{ color: 'var(--secondary)', fontSize: '18px', opacity: 0.5 }} />;
                                                    }

                                                    return (
                                                        <div key={opt} style={itemStyle}>
                                                            {icon}
                                                            <Text style={{
                                                                color: isSelected ? (isCorrectAns ? '#15803d' : '#b91c1c') : (isCorrectAns ? '#15803d' : 'inherit'),
                                                                fontWeight: (isSelected || isCorrectAns) ? 600 : 400
                                                            }}>
                                                                {opt}
                                                                {isCorrectAns && !isSelected && <Text type="secondary" style={{ fontStyle: 'italic', marginLeft: '8px', fontSize: '0.8rem' }}>(Đáp án đúng)</Text>}
                                                            </Text>
                                                        </div>
                                                    )
                                                })}
                                            </div>
                                        </div>
                                    </div>
                                </Card>
                            );
                        })}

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