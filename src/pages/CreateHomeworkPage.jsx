import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../config';
import { Form, Input, Button, Select, Card, InputNumber, Radio, message, Divider, Modal, Tooltip } from 'antd';
import { MinusCircleOutlined, PlusOutlined, SaveOutlined, ArrowLeftOutlined, ThunderboltOutlined, CopyOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

function CreateHomeworkPage({ token }) {
    const [subjects, setSubjects] = useState([]);
    const [loading, setLoading] = useState(false);
    
    // State cho tính năng Import JSON
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [jsonInput, setJsonInput] = useState('');

    const navigate = useNavigate();
    const [form] = Form.useForm();

    // Câu lệnh mẫu chuẩn xác để AI hiểu
    const PROMPT_TEMPLATE = `Tạo [SỐ CÂU HỎI] câu hỏi trắc nghiệm về chủ đề [THAY_CHỦ_ĐỀ_VÀO_ĐÂY].
Yêu cầu trả về duy nhất một JSON Array (không kèm lời dẫn), format chuẩn như sau:
[
  {
    "questionText": "Nội dung câu hỏi?",
    "optionA": "Đáp án A",
    "optionB": "Đáp án B",
    "optionC": "Đáp án C",
    "optionD": "Đáp án D",
    "correctAnswer": "A", 
    "score": 1
  }
]
Lưu ý: correctAnswer chỉ nhận giá trị "A", "B", "C" hoặc "D".`;

    useEffect(() => {
        axios.get(`${API_BASE_URL}/subject`, {
            headers: { Authorization: `Bearer ${token}` }
        })
        .then(res => setSubjects(res.data.result || []))
        .catch(err => message.error("Không tải được danh sách môn học" + err));
    }, [token]);

    // Hàm copy prompt vào bộ nhớ tạm
    const handleCopyPrompt = () => {
        navigator.clipboard.writeText(PROMPT_TEMPLATE);
        message.success("Đã copy câu lệnh! Giờ hãy paste vào ChatGPT/Gemini.");
    };

    // Hàm xử lý khi người dùng dán JSON vào và bấm "Nạp ngay"
    const handleImportJson = () => {
        try {
            // Lọc bỏ các ký tự thừa nếu AI lỡ chat thêm (ví dụ ```json ... ```)
            const cleanJson = jsonInput.replace(/```json/g, '').replace(/```/g, '').trim();
            const parsedData = JSON.parse(cleanJson);
            
            if (!Array.isArray(parsedData)) {
                message.error("Dữ liệu phải là mảng []");
                return;
            }

            // Validate sơ bộ xem có đủ key không
            if (!parsedData[0].questionText || !parsedData[0].correctAnswer) {
                message.warning("JSON thiếu trường dữ liệu quan trọng (questionText, correctAnswer...)");
                return;
            }

            form.setFieldsValue({
                questions: parsedData
            });

            message.success(`Đã nạp thành công ${parsedData.length} câu hỏi!`);
            setIsModalOpen(false);
        } catch (e) {
            console.error(e);
            message.error("JSON lỗi format! Hãy chắc chắn bạn chỉ copy phần mảng [...]");
        }
    };

    const onFinish = async (values) => {
        setLoading(true);
        try {
            const formattedContent = values.questions.map((q, index) => ({
                id: index + 1,
                question: q.questionText,
                options: [`A. ${q.optionA}`, `B. ${q.optionB}`, `C. ${q.optionC}`, `D. ${q.optionD}`],
                correctAnswer: q.correctAnswer,
                score: q.score
            }));

            const payload = {
                title: values.title,
                subjectId: values.subjectId,
                content: formattedContent
            };

            const res = await axios.post(`${API_BASE_URL}/homework`, payload, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (res.data.code === 1000) {
                message.success("Tạo đề thi thành công!");
                navigate('/');
            }
        } catch (error) {
            console.error(error);
            message.error("Lỗi tạo đề: " + (error.response?.data?.message || "Lỗi server"));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ padding: 40, maxWidth: 1000, margin: '0 auto', background: '#f0f2f5', minHeight: '100vh' }}>
            <div style={{ marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/')}>Về trang chủ</Button>
                
                <Button 
                    type="primary" 
                    style={{ background: '#722ed1', borderColor: '#722ed1' }} 
                    icon={<ThunderboltOutlined />} 
                    onClick={() => setIsModalOpen(true)}
                >
                    Nạp nhanh từ AI
                </Button>
            </div>

            <Card title="✏️ Soạn Đề Thi Mới" bordered={false}>
                <Form form={form} layout="vertical" onFinish={onFinish} initialValues={{ questions: [{}] }}>
                    
                    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20 }}>
                        <Form.Item name="title" label="Tên bài thi" rules={[{ required: true, message: 'Nhập tên bài thi!' }]}>
                            <Input placeholder="Ví dụ: Kiểm tra 1 tiết Hóa Học" size="large" />
                        </Form.Item>

                        <Form.Item name="subjectId" label="Môn học" rules={[{ required: true, message: 'Chọn môn học!' }]}>
                            <Select placeholder="Chọn môn" size="large">
                                {subjects.map(sub => (
                                    <Select.Option key={sub.id} value={sub.id}>{sub.name}</Select.Option>
                                ))}
                            </Select>
                        </Form.Item>
                    </div>

                    <Divider orientation="left">Danh sách câu hỏi</Divider>

                    <Form.List name="questions">
                        {(fields, { add, remove }) => (
                            <>
                                {fields.map(({ key, name, ...restField }, index) => (
                                    <Card key={key} size="small" style={{ marginBottom: 20, background: '#fafafa', border: '1px dashed #d9d9d9' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <h4>Câu hỏi số {index + 1}</h4>
                                            <MinusCircleOutlined onClick={() => remove(name)} style={{ color: 'red', cursor: 'pointer' }} />
                                        </div>

                                        <Form.Item {...restField} name={[name, 'questionText']} rules={[{ required: true, message: 'Nhập câu hỏi' }]}>
                                            <Input.TextArea placeholder="Nhập nội dung câu hỏi..." rows={2} />
                                        </Form.Item>

                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                                            {['A', 'B', 'C', 'D'].map(label => (
                                                <Form.Item key={label} {...restField} name={[name, `option${label}`]} label={`Đáp án ${label}`} rules={[{ required: true, message: 'Nhập đáp án' }]}>
                                                    <Input prefix={<b>{label}.</b>} />
                                                </Form.Item>
                                            ))}
                                        </div>

                                        <div style={{ display: 'flex', gap: 20, alignItems: 'center', marginTop: 10 }}>
                                            <Form.Item {...restField} name={[name, 'correctAnswer']} label="Đáp án đúng" style={{ marginBottom: 0, flex: 1 }} rules={[{ required: true }]}>
                                                <Radio.Group buttonStyle="solid">
                                                    <Radio.Button value="A">A</Radio.Button>
                                                    <Radio.Button value="B">B</Radio.Button>
                                                    <Radio.Button value="C">C</Radio.Button>
                                                    <Radio.Button value="D">D</Radio.Button>
                                                </Radio.Group>
                                            </Form.Item>
                                            <Form.Item {...restField} name={[name, 'score']} label="Điểm" initialValue={1} style={{ marginBottom: 0, width: 100 }} rules={[{ required: true }]}>
                                                <InputNumber min={0} max={10} />
                                            </Form.Item>
                                        </div>
                                    </Card>
                                ))}

                                <Form.Item>
                                    <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />}>Thêm câu hỏi</Button>
                                </Form.Item>
                            </>
                        )}
                    </Form.List>

                    <Form.Item>
                        <Button type="primary" htmlType="submit" size="large" icon={<SaveOutlined />} loading={loading} block>Hoàn tất & Lưu đề thi</Button>
                    </Form.Item>
                </Form>
            </Card>

            {/* --- MODAL NẠP AI XỊN XÒ --- */}
            <Modal 
                title={<span><ThunderboltOutlined style={{color: '#722ed1'}}/> Tạo đề thi siêu tốc với AI</span>}
                open={isModalOpen} 
                onOk={handleImportJson} 
                onCancel={() => setIsModalOpen(false)}
                okText="Nạp vào Form"
                cancelText="Đóng"
                width={700}
            >
                <div style={{background: '#f0f5ff', padding: 15, borderRadius: 8, border: '1px solid #adc6ff', marginBottom: 15}}>
                    <p style={{fontWeight: 'bold', color: '#10239e', marginBottom: 5}}>Bước 1: Copy câu lệnh này gửi cho ChatGPT / Gemini</p>
                    <code style={{display: 'block', background: '#fff', padding: 10, borderRadius: 5, border: '1px solid #d9d9d9', fontSize: 12, marginBottom: 10}}>
                        {PROMPT_TEMPLATE}
                    </code>
                    <Button icon={<CopyOutlined />} size="small" onClick={handleCopyPrompt}>
                        Copy câu lệnh mẫu
                    </Button>
                </div>

                <div style={{background: '#f6ffed', padding: 15, borderRadius: 8, border: '1px solid #b7eb8f'}}>
                    <p style={{fontWeight: 'bold', color: '#389e0d', marginBottom: 5}}>Bước 2: Dán kết quả JSON vào đây</p>
                    <Input.TextArea 
                        rows={8} 
                        value={jsonInput} 
                        onChange={(e) => setJsonInput(e.target.value)} 
                        placeholder='Dán đoạn mã [ { ... }, { ... } ] vào đây...'
                        style={{fontFamily: 'monospace'}}
                    />
                </div>
            </Modal>
        </div>
    );
}

export default CreateHomeworkPage;