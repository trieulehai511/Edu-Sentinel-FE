import axios from 'axios';
import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { API_BASE_URL } from '../config';
import { message, Radio, Button, Card, Spin, Progress, Space, Divider, Tag } from 'antd';
import {
    ArrowLeftOutlined,
    SendOutlined,
    QuestionCircleOutlined,
    ClockCircleOutlined
} from '@ant-design/icons';

const ExamPage = ({ token }) => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [exam, setExam] = useState(null);
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [myAnswers, setMyAnswers] = useState({});

    useEffect(() => {
        if (!id || !token) return;
        setLoading(true);
        axios.get(`${API_BASE_URL}/homework/${id}`, {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => {
                setExam(res.data.result);
            })
            .catch(err => {
                console.error(err);
                message.error("Không tìm thấy bài thi hoặc đã hết hạn!");
                navigate("/");
            })
            .finally(() => setLoading(false));
    }, [id, token, navigate]);

    const handleChoose = (questionId, e) => {
        const value = e.target.value;
        const selectedChar = value.split(".")[0];
        setMyAnswers(prev => ({
            ...prev,
            [questionId]: selectedChar
        }));
    };

    const handleSubmit = async () => {
        if (exam && Object.keys(myAnswers).length < exam.content.length) {
            message.warning("Bạn chưa hoàn thành tất cả các câu hỏi!");
            return;
        }

        setSubmitting(true);
        const payload = {
            homeworkId: id,
            answers: Object.keys(myAnswers).map(qId => ({
                questionId: parseInt(qId),
                selectedOption: myAnswers[qId]
            }))
        };

        try {
            const response = await axios.post(`${API_BASE_URL}/submissions`, payload, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (response.data.code === 1000) {
                const score = response.data.result.score;
                message.success(`Tuyệt vời! Bạn đã đạt ${score} điểm 🏆`);
                navigate('/');
            }
        } catch (error) {
            console.error(error);
            message.error("Lỗi nộp bài! Vui lòng kiểm tra kết nối.");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading || !exam) return (
        <div className="flex-center" style={{ height: '100vh' }}>
            <div style={{ textAlign: 'center' }}>
                <Spin size="large" />
                <p style={{ marginTop: '16px', color: 'var(--text-muted)' }}>Đang tải nội dung đề thi...</p>
            </div>
        </div>
    );

    const progressValue = Math.round((Object.keys(myAnswers).length / exam.content.length) * 100);

    return (
        <div style={{ minHeight: '100vh', padding: '40px 20px', backgroundColor: '#f0f2f5' }}>
            <div style={{ maxWidth: '900px', margin: '0 auto' }}>
                <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Button
                        icon={<ArrowLeftOutlined />}
                        onClick={() => navigate('/')}
                        className="flex-center"
                        style={{ border: 'none', background: 'transparent', color: 'var(--text-muted)' }}
                    >
                        Quay lại trang chủ
                    </Button>
                    <div style={{ textAlign: 'right' }}>
                        <Space>
                            <Tag icon={<ClockCircleOutlined />} color="orange" style={{ padding: '4px 12px', fontSize: '1rem' }}>
                                39:20 còn lại
                            </Tag>
                        </Space>
                    </div>
                </div>

                <div style={{ position: 'sticky', top: '20px', zIndex: 10, marginBottom: '24px' }}>
                    <Card size="small" className="glass shadow-sm" style={{ border: 'none' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                            <div style={{ flex: 1 }}>
                                <Progress
                                    percent={progressValue}
                                    status="active"
                                    strokeColor={{ '0%': '#10b981', '100%': '#3b82f6' }}
                                    showInfo={false}
                                />
                            </div>
                            <span style={{ fontWeight: 600, color: 'var(--primary)' }}>
                                {Object.keys(myAnswers).length}/{exam.content.length} đã làm
                            </span>
                        </div>
                    </Card>
                </div>

                <Card
                    className="shadow-lg radius-lg"
                    title={
                        <div style={{ padding: '10px 0' }}>
                            <h1 style={{ margin: 0, fontSize: '1.75rem' }}>{exam.title}</h1>
                            <p style={{ margin: '8px 0 0 0', color: 'var(--text-muted)', fontWeight: 400 }}>
                                {exam.subjectName || 'Kiểm tra tổng hợp'} • {exam.content.length} câu hỏi
                            </p>
                        </div>
                    }
                    extra={<QuestionCircleOutlined style={{ fontSize: '1.5rem', color: '#cbd5e1' }} />}
                >
                    {exam.content.map((q, index) => (
                        <div key={q.id} style={{ marginBottom: '40px' }}>
                            <div style={{ display: 'flex', gap: '16px', marginBottom: '20px' }}>
                                <div style={{
                                    width: '36px',
                                    height: '36px',
                                    background: myAnswers[q.id] ? 'var(--secondary)' : 'var(--primary)',
                                    color: 'white',
                                    borderRadius: '50%',
                                    flexShrink: 0,
                                    fontWeight: 700
                                }} className="flex-center shadow-sm">
                                    {index + 1}
                                </div>
                                <div style={{ flex: 1 }}>
                                    <h3 style={{ fontSize: '1.25rem', marginBottom: '12px', lineHeight: 1.4 }}>
                                        {q.question}
                                    </h3>
                                    <Tag color="cyan">+{q.score} điểm</Tag>

                                    <div style={{ marginTop: '24px' }}>
                                        <Radio.Group
                                            onChange={(e) => handleChoose(q.id, e)}
                                            value={myAnswers[q.id] ? `${myAnswers[q.id]}. ${exam.content[index].options.find(o => o.startsWith(myAnswers[q.id]))?.split(". ").slice(1).join(". ")}` : null}
                                            style={{ width: '100%' }}
                                        >
                                            <Space direction="vertical" style={{ width: '100%' }} size="middle">
                                                {q.options.map(opt => {
                                                    const isSelected = myAnswers[q.id] === opt.split(".")[0];
                                                    return (
                                                        <Radio
                                                            key={opt}
                                                            value={opt}
                                                            className={`exam-option ${isSelected ? 'selected' : ''}`}
                                                            style={{
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                padding: '16px 20px',
                                                                border: `1.5px solid ${isSelected ? 'var(--primary)' : '#e2e8f0'}`,
                                                                borderRadius: '12px',
                                                                width: '100%',
                                                                fontSize: '1rem',
                                                                background: isSelected ? '#f5f7ff' : 'white',
                                                                transition: 'all 0.2s ease',
                                                            }}
                                                        >
                                                            {opt}
                                                        </Radio>
                                                    );
                                                })}
                                            </Space>
                                        </Radio.Group>
                                    </div>
                                </div>
                            </div>
                            {index < exam.content.length - 1 && <Divider style={{ margin: '32px 0' }} />}
                        </div>
                    ))}

                    <div style={{ marginTop: '60px', textAlign: 'center' }}>
                        <Button
                            type="primary"
                            size="large"
                            icon={<SendOutlined />}
                            onClick={handleSubmit}
                            loading={submitting}
                            style={{
                                height: '56px',
                                padding: '0 60px',
                                borderRadius: '12px',
                                fontSize: '1.2rem',
                                fontWeight: 600,
                                background: 'linear-gradient(90deg, #4f46e5 0%, #7c3aed 100%)',
                                border: 'none',
                                boxShadow: '0 8px 16px -4px rgba(79, 70, 229, 0.4)'
                            }}
                        >
                            Nộp bài thi ngay
                        </Button>
                        <p style={{ marginTop: '16px', color: 'var(--text-muted)' }}>
                            Đã trả lời {Object.keys(myAnswers).length} trên tổng số {exam.content.length} câu hỏi
                        </p>
                    </div>
                </Card>
            </div>

            <style>{`
                .exam-option:hover {
                    border-color: var(--primary) !important;
                    background: #f8fafc !important;
                }
                .ant-radio-wrapper {
                    margin-inline-end: 0 !important;
                }
                .ant-radio {
                    transform: scale(1.2);
                    margin-right: 12px;
                }
            `}</style>
        </div>
    );
}

export default ExamPage;