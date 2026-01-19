import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../config';
import { Table, Button, Card, Tag, Avatar, message } from 'antd';
import { ArrowLeftOutlined, UserOutlined, CrownOutlined } from '@ant-design/icons';

function TeacherResultPage({ token }) {
    const { id } = useParams(); // ID bài tập
    const [submissions, setSubmissions] = useState([]);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        setLoading(true);
        // Gọi API mới vừa viết
        axios.get(`${API_BASE_URL}/submissions/by-homework/${id}`, {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => {
                const data = res.data.result;
                const list = Array.isArray(data) ? data : (data?.content || []);
                setSubmissions(list);
            })
            .catch(err => message.error("Lỗi tải danh sách nộp bài" + err))
            .finally(() => setLoading(false));
    }, [id, token]);

    const columns = [
        {
            title: '#',
            key: 'index',
            render: (text, record, index) => {
                // Top 1, 2, 3 có icon vương miện
                if (index === 0) return <CrownOutlined style={{ color: '#faad14', fontSize: 20 }} />;
                if (index === 1) return <CrownOutlined style={{ color: '#d9d9d9', fontSize: 18 }} />;
                if (index === 2) return <CrownOutlined style={{ color: '#cd7f32', fontSize: 18 }} />;
                return index + 1;
            },
            width: 60,
            align: 'center'
        },
        {
            title: 'Học sinh',
            dataIndex: ['student', 'fullName'], // Lấy student.fullName
            key: 'studentName',
            render: (text) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Avatar icon={<UserOutlined />} style={{ backgroundColor: '#87d068' }} />
                    <b>{text}</b>
                </div>
            )
        },
        {
            title: 'Điểm số',
            dataIndex: 'score',
            key: 'score',
            render: (score) => (
                <Tag color={score >= 8 ? 'green' : (score >= 5 ? 'blue' : 'red')} style={{ fontSize: 15, padding: '5px 15px' }}>
                    {score}
                </Tag>
            ),
            sorter: (a, b) => a.score - b.score,
        },
        {
            title: 'Ngày nộp',
            dataIndex: 'submittedAt',
            key: 'submittedAt',
            render: (date) => new Date(date).toLocaleString('vi-VN')
        }
    ];

    return (
        <div style={{ padding: 40, maxWidth: 1000, margin: '0 auto' }}>
            <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/')} style={{ marginBottom: 20 }}>
                Quay lại
            </Button>

            <Card title={<h2>📊 Bảng Xếp Hạng & Kết Quả</h2>}>
                <Table
                    dataSource={submissions}
                    columns={columns}
                    rowKey="id"
                    loading={loading}
                    locale={{ emptyText: 'Chưa có học sinh nào nộp bài này' }}
                />
            </Card>
        </div>
    );
}

export default TeacherResultPage;