import { useEffect, useState } from 'react';
import { 
  Layout, Typography, Space, Card, Button, Row, Col, Modal, Form, 
  Input, InputNumber, DatePicker, message, Spin, Radio, Select, 
  Drawer, Table
} from 'antd';
import { 
  PlusOutlined, WalletOutlined, FileSearchOutlined
} from '@ant-design/icons';
import { useAuthStore } from '../store/useAuthStore';
import { getWallets, createWallet, Wallet } from '../api/walletApi';
import { addTransaction, editTransaction, getStatement, StatementResponse, deleteTransaction} from '../api/transactionApi';
import dayjs from 'dayjs';
import { exportStatementToPdf } from '../utils/exportPdf';
import { DownloadOutlined, FileExcelOutlined } from '@ant-design/icons';
import { exportStatementToExcel } from '../utils/exportExcel';

const { RangePicker } = DatePicker;

const { Header, Content } = Layout;
const { Title, Text } = Typography;

const Dashboard = () => {
  const logout = useAuthStore((state) => state.logout);
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [totalBalance, setTotalBalance] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  
  // Modal & Drawer States
  const [isWalletModalVisible, setIsWalletModalVisible] = useState(false);
  const [isTxModalVisible, setIsTxModalVisible] = useState(false);
  const [isStatementVisible, setIsStatementVisible] = useState(false);
  const [selectedWallet, setSelectedWallet] = useState<Wallet | null>(null);
  const [statementData, setStatementData] = useState<StatementResponse | null>(null);
  const [activeWalletId, setActiveWalletId] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs]>([
    dayjs().startOf('month'), // Default to beginning of this month
    dayjs().endOf('month'),   // Default to end of this month
  ]);
  const [editingTransaction, setEditingTransaction] = useState<any>(null);
  
  const [walletForm] = Form.useForm();
  const [txForm] = Form.useForm();

  const fetchWallets = async () => {
    try {
        setLoading(true);
        const data = await getWallets();
        setWallets(data.wallets);
        setTotalBalance(data.totalBalance);
        
        // Automatically open modal if no wallets exist[cite: 1]
        if (data.wallets.length === 0) {
        setIsWalletModalVisible(true);
        }
    } catch (error) {
        message.error('Failed to load wallets');
    } finally {
        setLoading(false);
    }
  };

  useEffect(() => {
    if (!loading && wallets.length === 0) {
        setIsWalletModalVisible(true); // Requirement: Prompt user on first login[cite: 1]
    }
  }, [loading, wallets]);

  useEffect(() => {
    fetchWallets();
  }, []);


  const handleCreateWallet = async (values: any) => {
    try {
      await createWallet({
        ...values,
        startDate: values.startDate.toDate(),
      });
      message.success('Wallet created successfully!');
      setIsWalletModalVisible(false);
      walletForm.resetFields();
      fetchWallets();
    } catch (error) {
      message.error('Failed to create wallet');
    }
  };

  const loadStatementData = async (walletId: string, dates: [dayjs.Dayjs, dayjs.Dayjs]) => {
    try {
        const from = dates[0].toISOString();
        const to = dates[1].toISOString();
        const data = await getStatement(walletId, from, to);
        setStatementData(data);
    } catch (error) {
        message.error('Failed to load statement');
    }
  };

  const handleViewStatement = async (walletId: string) => {
    setActiveWalletId(walletId);
    setIsStatementVisible(true);
    await loadStatementData(walletId, dateRange);
  };

  const handleDateChange = async (dates: any) => {
    if (dates && activeWalletId) {
        setDateRange(dates);
        await loadStatementData(activeWalletId, dates);
    }
  };

  const handleDeleteTransaction = async (id: string) => {
    try {
        await deleteTransaction(id);
        message.success('Transaction deleted and balance restored');
        setIsStatementVisible(false); // Close drawer to refresh data
        fetchWallets(); // Refresh main dashboard balances
    } catch (error) {
        message.error('Failed to delete transaction');
    }
  };

  const handleOpenAddTx = (wallet: any) => {
    setSelectedWallet(wallet); // Set the current wallet in state
    setIsTxModalVisible(true); // Open the modal
    
    // Force the form to update to the NEW wallet's ID
    txForm.setFieldsValue({
        walletId: wallet._id,
        date: dayjs(),
        type: 'EXPENSE',
        amount: undefined,
        category: undefined,
        note: ''
    });
  };

  const handleCloseModal = () => {
    setIsTxModalVisible(false);  // Closes the modal
    setEditingTransaction(null); // Forgets the edit data
    txForm.resetFields();        // Wipes the form clean
  };

  const handleEditClick = (record: any) => {
    setEditingTransaction(record); 
    setIsTxModalVisible(true); 
    
    // This magically fills the form with the old data!
    txForm.setFieldsValue({
        amount: record.amount,
        type: record.type,
        category: record.category,
        note: record.note,
        date: dayjs(record.date) 
    });
  };

  const handleSave = async (values: any) => {
    try {
        // Format the date so the backend doesn't get a complex dayjs object
        const submitData = {
        ...values,
        date: values.date ? values.date.toISOString() : dayjs().toISOString()
        };

        if (editingTransaction) {
        await editTransaction(editingTransaction._id, submitData);
        message.success('Transaction updated!');
        } else {
        await addTransaction(submitData);
        message.success('Transaction added!');
        }

        handleCloseModal(); // Use your existing close function to reset everything
        fetchWallets(); // Refresh the main dashboard cards
        
        // Refresh the side drawer if it's open
        if (activeWalletId) loadStatementData(activeWalletId, dateRange);

    } catch (error) {
        message.error('Failed to save transaction');
    }
  };

  const formatCurrency = (value: number) => 
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);

  return (
    <>
      <Layout style={{ minHeight: '100vh' }}>
        <Header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff', padding: '0 50px', borderBottom: '1px solid #f0f0f0' }}>
          <Title level={3} style={{ margin: 0 }}>Quản Lý Chi Tiêu</Title>
          <Button onClick={logout}>Logout</Button>
        </Header>

        <Content style={{ padding: '50px', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
          <Row justify="space-between" align="middle" style={{ marginBottom: 24 }}>
            <Col>
              <Title level={2} style={{ margin: 0 }}>Dashboard</Title>
              <Text type="secondary">Manage your finances and tracking</Text>
            </Col>
            <Col>
              <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsWalletModalVisible(true)}>
                Add Wallet
              </Button>
            </Col>
          </Row>

          <Card style={{ marginBottom: 24, background: '#1890ff', borderRadius: '12px' }}>
            <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 16 }}>Total Net Worth</Text>
            <Title level={1} style={{ color: 'white', margin: 0 }}>{formatCurrency(totalBalance)}</Title>
          </Card>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '100px' }}><Spin size="large" /></div>
          ) : (
            <Row gutter={[16, 16]}>
              {wallets.map((wallet) => (
                <Col xs={24} sm={12} md={8} key={wallet._id}>
                  <Card 
                    hoverable 
                    actions={[
                      <PlusOutlined 
                        key="add" 
                        title="Add Transaction" 
                        onClick={() => handleOpenAddTx(wallet)} 
                      />,
                      <FileSearchOutlined key="statement" title="View Statement" onClick={() => handleViewStatement(wallet._id)} />
                    ]}
                  >
                    <Card.Meta 
                      avatar={<WalletOutlined style={{ fontSize: 24, color: '#1890ff' }} />}
                      title={wallet.name} 
                      description={wallet.bankName || 'Personal Wallet'} 
                    />
                    <div style={{ marginTop: 16 }}>
                      <Text type="secondary">Balance</Text>
                      <Title level={4} style={{ margin: 0 }}>{formatCurrency(wallet.currentBalance)}</Title>
                    </div>
                  </Card>
                </Col>
              ))}
            </Row>
          )}
        </Content>
      </Layout>

      {/* MODAL: Create Wallet */}
      <Modal title="New Wallet" open={isWalletModalVisible} onCancel={() => setIsWalletModalVisible(false)} footer={null}>
        <Form form={walletForm} layout="vertical" onFinish={handleCreateWallet}>
          <Form.Item name="name" label="Name" rules={[{ required: true }]}>
            <Input placeholder="e.g., Techcombank, My Cash" />
          </Form.Item>
          <Form.Item name="bankName" label="Bank (Optional)">
            <Input placeholder="e.g., Vietcombank" />
          </Form.Item>
          <Form.Item name="openingBalance" label="Starting Balance" rules={[{ required: true }]}>
            <InputNumber style={{ width: '100%' }} addonAfter="VND" />
          </Form.Item>
          <Form.Item name="startDate" label="Tracking From" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Button type="primary" htmlType="submit" block>Create</Button>
        </Form>
      </Modal>

      {/* MODAL: Add / Edit Transaction */}
      <Modal 
        title={editingTransaction ? "Edit Transaction" : `Transaction: ${selectedWallet?.name}`} 
        open={isTxModalVisible} 
        onCancel={handleCloseModal} 
        footer={null}
      >
        <Form form={txForm} layout="vertical" onFinish={handleSave}>
            <Form.Item 
                name="walletId" 
                key={selectedWallet?._id} // Adding a KEY forces the input to refresh
                initialValue={selectedWallet?._id} 
                hidden
            >
                <Input />
            </Form.Item>
            
            <Form.Item name="type" label="Type" rules={[{ required: true }]}>
            <Radio.Group buttonStyle="solid">
                <Radio.Button value="INCOME">Income (+)</Radio.Button>
                <Radio.Button value="EXPENSE">Expense (-)</Radio.Button>
            </Radio.Group>
            </Form.Item>

            <Form.Item name="amount" label="Amount" rules={[{ required: true }]}>
            <InputNumber style={{ width: '100%' }} addonAfter="VND" />
            </Form.Item>

            <Form.Item name="category" label="Category" rules={[{ required: true }]}>
            <Select placeholder="Select category">
                <Select.Option value="Salary">Salary</Select.Option>
                <Select.Option value="Food">Food</Select.Option>
                <Select.Option value="Shopping">Shopping</Select.Option>
                <Select.Option value="Bills">Bills</Select.Option>
            </Select>
            </Form.Item>

            <Form.Item name="date" label="Date" rules={[{ required: true }]} initialValue={dayjs()}>
            <DatePicker style={{ width: '100%' }} />
            </Form.Item>

            <Form.Item name="note" label="Note"><Input.TextArea /></Form.Item>

            <Button type="primary" htmlType="submit" block>
            {editingTransaction ? "Update Transaction" : "Save Transaction"}
            </Button>
        </Form>
      </Modal>

      {/* DRAWER: Statement Report */}
      <Drawer 
        title={
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                <span>{`Sao Kê: ${statementData?.walletName}`}</span>
                <Space>
                    {statementData && (
                    <>
                        <Button 
                        icon={<FileExcelOutlined />} 
                        onClick={() => exportStatementToExcel(
                            statementData.walletName, 
                            statementData.transactions, 
                            dateRange
                        )}
                        >
                        Excel
                        </Button>
                        <Button 
                        type="primary" 
                        icon={<DownloadOutlined />} 
                        onClick={() => exportStatementToPdf(
                            statementData.walletName, 
                            statementData.transactions, 
                            dateRange
                        )}
                        >
                        PDF
                        </Button>
                    </>
                    )}
                </Space>
            </div>
        } width={640} open={isStatementVisible} onClose={() => setIsStatementVisible(false)}>
        <Space direction="vertical" style={{ width: '100%', marginBottom: 20 }}>
            <Text strong>Filter by Date:</Text>
            <RangePicker 
            value={dateRange} 
            onChange={handleDateChange} 
            style={{ width: '100%' }}
            />
        </Space>
        {statementData && (
          <>
            <Row gutter={[8, 8]} style={{ marginBottom: 20 }}>
              <Col span={12}><Card size="small" title="Opening"><Text strong>{formatCurrency(statementData.statement.openingBalance)}</Text></Card></Col>
              <Col span={12}><Card size="small" title="Closing"><Text strong>{formatCurrency(statementData.statement.closingBalance)}</Text></Card></Col>
            </Row>
            <Table 
              dataSource={statementData.transactions} 
              rowKey="_id" 
              pagination={{ pageSize: 5 }}
              columns={[
                { title: 'Date', dataIndex: 'date', render: (d) => dayjs(d).format('DD/MM') },
                { title: 'Amount', dataIndex: 'amount', render: (a, r) => (
                  <Text type={r.type === 'INCOME' ? 'success' : 'danger'}>
                    {r.type === 'INCOME' ? '+' : '-'}{a.toLocaleString()}
                  </Text>
                )},
                { title: 'Category', dataIndex: 'category' },
                { 
                    title: 'Note', // Add this column
                    dataIndex: 'note', 
                    render: (text) => <Text type="secondary">{text || '-'}</Text>,
                    ellipsis: true // This keeps the table neat if notes are long
                },
                {
                    title: 'Action',
                    key: 'action',
                    render: (_, record) => (
                        <Space size="middle">
                            <Typography.Link onClick={() => handleEditClick(record)}>
                                Edit
                            </Typography.Link>
                            <Typography.Link 
                                type="danger" 
                                onClick={() => handleDeleteTransaction(record._id)}
                            >
                                Delete
                            </Typography.Link>
                        </Space>
                    ),
                }
              ]} 
            />
          </>
        )}
      </Drawer>
    </>
  );
};

export default Dashboard;
