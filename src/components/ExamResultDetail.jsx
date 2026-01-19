import React from 'react';
import { Card, Tag, Typography, Space } from 'antd';
import {
    CheckCircleOutlined,
    CloseCircleOutlined,
    QuestionCircleOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;

export default function ExamResultDetail({ detail }) {
    if (!detail) return null;

    // Support various aliases for the question list
    let questionList = detail.details || detail.submissionDetails || detail.questions || detail.results || [];
    if (!Array.isArray(questionList)) questionList = [];

    // Summary info
    const totalQuestions = questionList.length;
    const correctCount = questionList.filter(q => {
        const selectedOption = q.selectedOption || q.userAnswer || q.studentAnswer || q.picked;
        const serverCorrectAns = q.correctAnswer || q.correct_answer || q.correctOption || q.key;
        const serverIsCorrect = q.isCorrect ?? q.is_correct ?? q.correct ?? q.passed;

        if (serverIsCorrect !== undefined) return serverIsCorrect;

        const sOpt = typeof selectedOption === 'string' ? selectedOption.trim() : selectedOption;
        const cAns = typeof serverCorrectAns === 'string' ? serverCorrectAns.trim() : serverCorrectAns;

        return sOpt && cAns && sOpt === cAns;
    }).length;

    return (
        <div>
            <Card
                className="radius-lg shadow-md"
                style={{ marginBottom: '32px', border: 'none', background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)' }}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'white' }}>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                            <Tag color="rgba(255,255,255,0.2)" style={{ color: 'white', border: 'none' }}>
                                {detail.student?.fullName || 'Học sinh'}
                            </Tag>
                            {detail.submittedAt && (
                                <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.85rem' }}>
                                    • {new Date(detail.submittedAt).toLocaleString('vi-VN')}
                                </Text>
                            )}
                        </div>
                        <Title level={1} style={{ color: 'white', margin: '0', fontSize: '2rem' }}>{detail.homeworkTitle || detail.title || 'Chi tiết bài thi'}</Title>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        <div style={{
                            background: 'rgba(255,255,255,0.2)',
                            padding: '16px 24px',
                            borderRadius: '16px',
                            backdropFilter: 'blur(10px)',
                            border: '1px solid rgba(255,255,255,0.3)'
                        }}>
                            <Text style={{ color: 'white', display: 'block', fontSize: '0.9rem' }}>ĐIỂM SỐ</Text>
                            <Title level={2} style={{ color: 'white', margin: 0, fontSize: '2.5rem' }}>
                                {detail.score} <small style={{ fontSize: '1rem', opacity: 0.8 }}>/ 10</small>
                            </Title>
                        </div>
                    </div>
                </div>
            </Card>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <Title level={4} style={{ margin: 0 }}>
                    <QuestionCircleOutlined style={{ marginRight: '8px', color: 'var(--primary)' }} />
                    Xem lại bài thi
                </Title>
                <Space size="large">
                    <Text type="secondary">Tổng: <b>{totalQuestions}</b> câu</Text>
                    <Text type="success">Đúng: <b>{correctCount}</b></Text>
                    <Text type="danger">Sai: <b>{totalQuestions - correctCount}</b></Text>
                </Space>
            </div>

            {questionList.length === 0 && (
                <Card style={{ textAlign: 'center', padding: '40px', borderRadius: '12px' }}>
                    <Text type="secondary">Không có dữ liệu chi tiết câu hỏi cho bài thi này.</Text>
                    <br />
                    <Text type="secondary" style={{ fontSize: '0.85rem' }}>Dữ liệu có thể đang được tải hoặc chưa được đồng bộ.</Text>
                </Card>
            )}

            {questionList.map((q, index) => {
                // Support various aliases for question fields
                const questionText = q.question || q.questionText || q.title || q.content || `Câu hỏi ${index + 1}`;
                const options = q.options || q.choices || q.answers || [];
                const selectedOption = q.selectedOption || q.userAnswer || q.studentAnswer || q.picked;
                const serverCorrectAns = q.correctAnswer || q.correct_answer || q.correctOption || q.key;

                // Defensive logic to detect correctness from server response
                const serverIsCorrect = q.isCorrect ?? q.is_correct ?? q.correct ?? q.passed;

                // fallback logic: compare selected vs correct if server field is missing
                const isCorrect = serverIsCorrect !== undefined
                    ? serverIsCorrect
                    : (() => {
                        const sOpt = typeof selectedOption === 'string' ? selectedOption.trim().toLowerCase() : selectedOption;
                        const cAns = typeof serverCorrectAns === 'string' ? serverCorrectAns.trim().toLowerCase() : serverCorrectAns;
                        return !!(sOpt && cAns && sOpt === cAns);
                    })();

                const statusColor = isCorrect ? 'var(--secondary)' : 'var(--danger)';

                return (
                    <Card
                        key={q.questionId || q.id || index}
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
                                    <Title level={5} style={{ margin: 0, fontSize: '1.15rem' }}>{questionText}</Title>
                                    {isCorrect
                                        ? <Tag color="success" icon={<CheckCircleOutlined />} style={{ padding: '4px 12px', borderRadius: '4px' }}>ĐÚNG</Tag>
                                        : <Tag color="error" icon={<CloseCircleOutlined />} style={{ padding: '4px 12px', borderRadius: '4px' }}>SAI</Tag>
                                    }
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    {options.map((opt) => {
                                        if (typeof opt !== 'string') return null;
                                        const optionChar = opt.split('.')[0]?.trim();
                                        const isSelected = typeof selectedOption === 'string' ? selectedOption.trim() === optionChar : selectedOption === optionChar;
                                        const isCorrectAns = typeof serverCorrectAns === 'string' ? serverCorrectAns.trim() === optionChar : serverCorrectAns === optionChar;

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
        </div>
    );
}
