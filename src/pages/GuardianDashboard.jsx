import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout, Menu, Input, Button, Card, Row, Col, message, Avatar, Space, Modal, Typography, Table, Tag } from 'antd';
import {
    LogoutOutlined,
    UserOutlined,
    TeamOutlined,
    PlusOutlined,
    LineChartOutlined,
    SafetyCertificateOutlined,
    EyeOutlined,
    PlusCircleOutlined
} from '@ant-design/icons';
import axios from 'axios';
import { API_BASE_URL } from '../config';
import ExamResultDetail from '../components/ExamResultDetail';

const { Header, Sider, Content } = Layout;
const { Title, Text } = Typography;

export default function GuardianDashboard({ token, onLogout }) {
    const navigate = useNavigate();
    const [children, setChildren] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [connectUsername, setConnectUsername] = useState("");
    const [connecting, setConnecting] = useState(false);
    const [selectedChild, setSelectedChild] = useState(null); // For viewing history
    const [childHistory, setChildHistory] = useState([]);
    const [historyLoading, setHistoryLoading] = useState(false);
    const [viewDetail, setViewDetail] = useState(null); // Detail data for modal
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

    const fetchChildren = useCallback(async () => {
        try {
            setLoading(true);
            const response = await axios.get(`${API_BASE_URL}/guardian/children`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setChildren(response.data.result || []);
        } catch (error) {
            console.error(error);
            // message.error("Không thể tải danh sách con.");
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        fetchChildren();
    }, [fetchChildren]);

    const handleConnect = async () => {
        if (!connectUsername) return message.warning("Vui lòng nhập tên đăng nhập của con!");

        setConnecting(true);
        try {
            // API: POST /guardian/connect?studentUsername=...
            await axios.post(`${API_BASE_URL}/guardian/connect`, null, {
                params: { studentUsername: connectUsername },
                headers: { Authorization: `Bearer ${token}` }
            });

            message.success("Kết nối thành công! 🎉");
            setIsModalOpen(false);
            setConnectUsername("");
            fetchChildren(); // Refresh list
        } catch (error) {
            message.error(error.response?.data?.message || "Kết nối thất bại. Kiểm tra lại username!");
        } finally {
            setConnecting(false);
        }
    };

    const handleViewHistory = async (child) => {
        setSelectedChild(child);
        setHistoryLoading(true);
        try {
            // API: GET /guardian/student-history/{id}
            const res = await axios.get(`${API_BASE_URL}/guardian/student-history/${child.id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setChildHistory(res.data.result || []);
        } catch (error) {
            message.warning("Không thể tải lịch sử học tập.");
            console.error(error);
        } finally {
            setHistoryLoading(false);
        }
    };

    const closeHistory = () => {
        setSelectedChild(null);
        setChildHistory([]);
    }

    const handleViewSubmissionDetail = async (submissionId) => {
        try {
            const res = await axios.get(`${API_BASE_URL}/guardian/submission/${submissionId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            let submissionData = res.data.result;
            const submissionDetails = submissionData.details || submissionData.submissionDetails || [];

            // Similar merge logic as in SubmissionDetailPage
            const needsHomeworkUpdate = submissionData.homeworkId && (
                submissionDetails.length === 0 ||
                (submissionDetails[0] && !submissionDetails[0].questionText && !submissionDetails[0].question)
            );

            if (needsHomeworkUpdate) {
                try {
                    // For Guardian Dashboard, we always use the guardian endpoint
                    const homeworkRes = await axios.get(`${API_BASE_URL}/guardian/homework/${submissionData.homeworkId}`, {
                        headers: { Authorization: `Bearer ${token}` }
                    });

                    let homeworkQuestions = homeworkRes.data.result.content || homeworkRes.data.result.questions || [];

                    if (typeof homeworkQuestions === 'string') {
                        try {
                            homeworkQuestions = JSON.parse(homeworkQuestions);
                        } catch (e) {
                            console.error("Failed to parse homework content:", e);
                            homeworkQuestions = [];
                        }
                    }

                    const enrichedDetails = submissionDetails.map(sd => {
                        const questionInfo = homeworkQuestions.find(q => {
                            const qId = q.id !== undefined ? q.id : q.questionId;
                            const sdId = sd.questionId !== undefined ? sd.questionId : sd.id;
                            return qId != null && sdId != null && qId.toString() === sdId.toString();
                        }) || {};
                        return { ...questionInfo, ...sd };
                    });

                    submissionData.details = enrichedDetails;
                } catch (hErr) {
                    console.error("Error fetching homework for merge in dashboard:", hErr);
                }
            }

            setViewDetail(submissionData);
            setIsDetailModalOpen(true);
        } catch (err) {
            console.error("Dashboard View Error:", err);
            message.error("Không thể tải chi tiết bài thi.");
        }
    };

    // Columns for History Table
    const columns = [
        {
            title: 'Tên bài thi',
            dataIndex: 'homeworkTitle', // Adjust based on actual API response
            key: 'homeworkTitle',
            render: (text) => <Text strong>{text || 'Bài tập'}</Text>,
        },
        {
            title: 'Môn học',
            dataIndex: 'subjectName',
            key: 'subjectName',
            render: (text) => <Tag color="blue">{text || 'Toán'}</Tag>
        },
        {
            title: 'Điểm số',
            dataIndex: 'score',
            key: 'score',
            render: (score) => {
                let color = score >= 8 ? 'green' : score >= 5 ? 'orange' : 'red';
                return <Tag color={color} style={{ fontSize: '14px', padding: '4px 8px' }}>{score}</Tag>;
            }
        },
        {
            title: 'Ngày nộp',
            dataIndex: 'submittedAt',
            key: 'submittedAt',
            render: (date) => new Date(date).toLocaleString('vi-VN')
        },
        {
            title: 'Thao tác',
            key: 'action',
            render: (_, record) => (
                <Button
                    type="link"
                    icon={<EyeOutlined />}
                    onClick={() => handleViewSubmissionDetail(record.id)}
                >
                    Chi tiết
                </Button>
            )
        }
    ];

    return (
        <Layout style={{ minHeight: '100vh' }}>
            <Sider theme="light" width={260} className="shadow-md">
                <div style={{ padding: '24px', textAlign: 'center' }}>
                    <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>🛡️</div>
                    <Title level={4} style={{ margin: 0 }}>Edu Guardian</Title>
                    <Text type="secondary">Dành cho Phụ Huynh</Text>
                </div>
                <Menu
                    mode="inline"
                    defaultSelectedKeys={['1']}
                    style={{ borderRight: 0, marginTop: '16px' }}
                    items={[
                        { key: '1', icon: <TeamOutlined />, label: 'Quản lý con' },
                        { key: '2', icon: <UserOutlined />, label: 'Hồ sơ phụ huynh' },
                    ]}
                />
            </Sider>

            <Layout style={{ background: '#f8fafc' }}>
                <Header style={{ background: '#fff', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }} className="shadow-sm">
                    <Title level={4} style={{ margin: 0 }}>Quản lý con cái 👨‍👩‍👧‍👦</Title>
                    <Space size="middle">
                        <Avatar style={{ backgroundColor: '#0ea5e9' }} icon={<UserOutlined />} />
                        <Button type="text" danger icon={<LogoutOutlined />} onClick={onLogout}>
                            Đăng xuất
                        </Button>
                    </Space>
                </Header>

                <Content style={{ padding: '32px' }}>
                    {!selectedChild ? (
                        <>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                                <div>
                                    <Title level={2} style={{ margin: 0 }}>Danh sách học sinh</Title>
                                    <Text type="secondary">Theo dõi quá trình học tập của các con</Text>
                                </div>
                                <div style={{ display: 'flex', gap: '16px' }}>
                                    <Button
                                        type="primary"
                                        icon={<PlusCircleOutlined />}
                                        size="large"
                                        onClick={() => navigate('/create-homework')}
                                        style={{
                                            backgroundColor: '#10b981',
                                            borderColor: '#10b981',
                                            boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)'
                                        }}
                                    >
                                        Soạn đề thi
                                    </Button>
                                    <Button
                                        type="primary"
                                        icon={<PlusOutlined />}
                                        size="large"
                                        onClick={() => setIsModalOpen(true)}
                                        style={{
                                            backgroundColor: '#0ea5e9',
                                            boxShadow: '0 4px 12px rgba(14, 165, 233, 0.3)'
                                        }}
                                    >
                                        Kết nối tài khoản con
                                    </Button>
                                </div>
                            </div>

                            <Row gutter={[24, 24]}>
                                {loading ? (
                                    <Col span={24}><Card loading /></Col>
                                ) : !Array.isArray(children) || children.length === 0 ? (
                                    <Col span={24}>
                                        <Card style={{ textAlign: 'center', padding: '60px', borderRadius: '16px' }}>
                                            <SafetyCertificateOutlined style={{ fontSize: '4rem', color: '#cbd5e1', marginBottom: '16px' }} />
                                            <Title level={4} style={{ color: '#64748b' }}>Chưa kết nối với con nào</Title>
                                            <Button type="dashed" onClick={() => setIsModalOpen(true)}>Thêm ngay</Button>
                                        </Card>
                                    </Col>
                                ) : (
                                    children.map(child => (
                                        <Col xs={24} sm={12} lg={8} key={child.id}>
                                            <Card
                                                hoverable
                                                style={{ borderRadius: '16px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}
                                                actions={[
                                                    <Button type="link" icon={<LineChartOutlined />} onClick={() => handleViewHistory(child)}>Xem kết quả học tập</Button>
                                                ]}
                                            >
                                                <Card.Meta
                                                    avatar={<Avatar size={64} style={{ backgroundColor: '#fde047', color: '#000', fontSize: '24px' }}>{child.username ? child.username.charAt(0).toUpperCase() : '?'}</Avatar>}
                                                    title={<span style={{ fontSize: '18px' }}>{child.fullName || child.username || 'Học sinh'}</span>}
                                                    description={
                                                        <Space direction="vertical" size={0}>
                                                            <Text type="secondary">@{child.username || 'unknown'}</Text>
                                                            <Tag color="blue">Học sinh</Tag>
                                                        </Space>
                                                    }
                                                />
                                            </Card>
                                        </Col>
                                    ))
                                )}
                            </Row>
                        </>
                    ) : (
                        // View History Mode
                        <div className="animate-fade-in">
                            <Button onClick={closeHistory} style={{ marginBottom: 16 }}>← Quay lại danh sách</Button>
                            <Card title={<span>Lịch sử học tập của <b>{selectedChild.fullName}</b></span>} style={{ borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
                                <Table
                                    dataSource={childHistory}
                                    columns={columns}
                                    rowKey="id"
                                    loading={historyLoading}
                                    pagination={{ pageSize: 5 }}
                                />
                            </Card>
                        </div>
                    )}

                    {/* Modal Add Child */}
                    <Modal
                        title="Kết nối với tài khoản con"
                        open={isModalOpen}
                        onOk={handleConnect}
                        onCancel={() => setIsModalOpen(false)}
                        confirmLoading={connecting}
                        okText="Kết nối"
                        cancelText="Hủy"
                    >
                        <p>Nhập <b>username</b> của tài khoản con (Học sinh) để gửi yêu cầu kết nối.</p>
                        <Input
                            placeholder="Ví dụ: contrai2024"
                            prefix={<UserOutlined />}
                            size="large"
                            value={connectUsername}
                            onChange={(e) => setConnectUsername(e.target.value)}
                        />
                    </Modal>

                    {/* Modal View Detail Result */}
                    <Modal
                        title="Chi tiết bài làm"
                        open={isDetailModalOpen}
                        onCancel={() => setIsDetailModalOpen(false)}
                        footer={null}
                        width={800}
                        style={{ top: 20 }}
                    >
                        {viewDetail && <ExamResultDetail detail={viewDetail} />}
                    </Modal>

                </Content>
            </Layout>
        </Layout>
    );
}
