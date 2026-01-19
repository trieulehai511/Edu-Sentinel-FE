import React, { useState, useEffect, useMemo } from 'react';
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

    const role = useMemo(() => {
        const decoded = parseJwt(token);
        return decoded ? decoded.scope : null;
    }, [token]);

    useEffect(() => {
        const fetchDetail = async () => {
            if (!id || !token) return;
            setLoading(true);
            try {
                // Nếu là Phụ huynh (SUPERVISE) thì dùng /guardian/submission (số ít)
                // Nếu là Học sinh (STUDENT) thì dùng /submissions (số nhiều - như cũ)
                const endpoint = role === 'SUPERVISE' ? 'guardian/submission' : 'submissions';

                const res = await axios.get(`${API_BASE_URL}/${endpoint}/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });

                let submissionData = res.data.result;
                if (!submissionData) {
                    message.error("Không tìm thấy dữ liệu bài thi.");
                    return;
                }
                const submissionDetails = submissionData.details || submissionData.submissionDetails || [];

                // Check if we need to fetch homework content (e.g., if details only have questionId and selectedOption)
                const needsHomeworkUpdate = submissionData.homeworkId && (
                    submissionDetails.length === 0 ||
                    (submissionDetails[0] && !submissionDetails[0].questionText && !submissionDetails[0].question)
                );

                if (needsHomeworkUpdate) {
                    try {
                        const homeworkEndpoint = role === 'SUPERVISE'
                            ? `${API_BASE_URL}/guardian/homework/${submissionData.homeworkId}`
                            : `${API_BASE_URL}/homework/${submissionData.homeworkId}`;

                        const homeworkRes = await axios.get(homeworkEndpoint, {
                            headers: { Authorization: `Bearer ${token}` }
                        });

                        // Homework data might store questions in 'content' or 'questions'
                        let homeworkQuestions = homeworkRes.data.result?.content || homeworkRes.data.result?.questions || [];

                        // Handle case where content is a JSON string (common in some backends)
                        if (typeof homeworkQuestions === 'string') {
                            try {
                                homeworkQuestions = JSON.parse(homeworkQuestions);
                            } catch (e) {
                                console.error("Failed to parse homework content:", e);
                                homeworkQuestions = [];
                            }
                        }

                        // Merge logic
                        const enrichedDetails = submissionDetails.map(sd => {
                            // Match by ID robustly
                            const questionInfo = homeworkQuestions.find(q => {
                                const qId = q.id !== undefined ? q.id : q.questionId;
                                const sdId = sd.questionId !== undefined ? sd.questionId : sd.id;
                                return qId != null && sdId != null && qId.toString() === sdId.toString();
                            }) || {};
                            return { ...questionInfo, ...sd };
                        });

                        // If submissionDetails was empty, try to populate from homework (this happens if details is empty but homeworkId exists)
                        // Note: This assumes the student answered all questions in order if details is missing but we want to show the quiz.
                        // However, if details is empty, we don't know the selected options. 
                        // The user said "details" has "questionId" and "selectedOption", so we usually have something.

                        submissionData.details = enrichedDetails;
                    } catch (hErr) {
                        console.error("Error fetching homework for merge:", hErr);
                    }
                }

                setDetail(submissionData);
            } catch (err) {
                console.error("Detail Error Detail:", err.response?.data || err.message);
                message.error(`Lỗi tải chi tiết: ${err.response?.data?.message || err.message}`);
            } finally {
                setLoading(false);
            }
        };
        fetchDetail();
    }, [id, token, role]);

    const isGuardian = role === 'SUPERVISE';
    const backPath = isGuardian ? '/' : '/history';
    const backLabel = isGuardian ? 'Quay lại trang chủ' : 'Quay lại lịch sử';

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
                        onClick={() => navigate(backPath)}
                        className="flex-center"
                    >
                        {backLabel}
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
                                onClick={() => navigate(backPath)}
                                style={{ borderRadius: '8px', padding: '0 40px', height: '48px' }}
                            >
                                {isGuardian ? 'Quay về bảng điều khiển' : 'Quay về bảng thành tích'}
                            </Button>
                        </div>
                    </div>
                </Content>
            </Layout>
        </Layout>
    );
}

export default SubmissionDetailPage;