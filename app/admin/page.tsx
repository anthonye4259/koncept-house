"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
    Building2,
    Users,
    Wrench,
    DollarSign,
    LogOut,
    Loader2,
    ChevronRight,
    MessageSquare,
    Send,
    Trash2,
    AlertCircle
} from "lucide-react"

// Mock data for demo mode
const MOCK_TENANTS = [
    { id: '1', firstName: 'John', lastName: 'Smith', email: 'john@example.com', buildingId: 'capitol-view', unitNumber: '101', businessName: 'Smith Consulting', balance: 2500, status: 'active' },
    { id: '2', firstName: 'Sarah', lastName: 'Johnson', email: 'sarah@example.com', buildingId: 'capitol-view', unitNumber: '102', businessName: 'SJ Designs', balance: 0, status: 'active' },
    { id: '3', firstName: 'Mike', lastName: 'Williams', email: 'mike@example.com', buildingId: 'castleberry-hill', unitNumber: '201', businessName: 'MW Photography', balance: 1800, status: 'active' },
    { id: '4', firstName: 'Emily', lastName: 'Brown', email: 'emily@example.com', buildingId: 'castleberry-hill', unitNumber: '202', businessName: 'Brown Creative', balance: 0, status: 'active' },
]

const MOCK_MAINTENANCE = [
    { id: '1', tenant: 'John Smith', unit: '101', building: 'Capitol View', issue: 'AC not cooling properly', status: 'pending', date: '12/10/24', priority: 'high' },
    { id: '2', tenant: 'Sarah Johnson', unit: '102', building: 'Capitol View', issue: 'Leaking faucet', status: 'in_progress', date: '12/08/24', priority: 'medium' },
    { id: '3', tenant: 'Mike Williams', unit: '201', building: 'Castleberry Hill', issue: 'Light fixture broken', status: 'completed', date: '12/05/24', priority: 'low' },
]

const INITIAL_MESSAGES = [
    { id: '1', building: 'capitol-view', content: 'Reminder: Pool maintenance scheduled for tomorrow, Dec 13th. The pool will be closed from 9am-2pm.', sender: 'Kai', timestamp: new Date('2024-12-12T10:30:00'), pinned: true },
    { id: '2', building: 'all', content: 'Happy Holidays from Koncept House! Our office will have reduced hours Dec 24-26.', sender: 'Anthony', timestamp: new Date('2024-12-11T14:00:00'), pinned: false },
    { id: '3', building: 'castleberry-hill', content: 'Parking lot resurfacing is complete. Thank you for your patience!', sender: 'Kai', timestamp: new Date('2024-12-10T09:15:00'), pinned: false },
    { id: '4', building: 'capitol-view', content: 'Welcome to all new residents! Please stop by the office to pick up your amenity access cards.', sender: 'Anthony', timestamp: new Date('2024-12-08T11:00:00'), pinned: false },
]

const BUILDINGS = {
    'capitol-view': 'Capitol View',
    'castleberry-hill': 'Castleberry Hill',
    'all': 'All Buildings',
}

export default function AdminDashboardPage() {
    const router = useRouter()
    const { user, isAdmin, loading, logout, isDemo } = useAuth()
    const [activeTab, setActiveTab] = useState("overview")
    const [messages, setMessages] = useState(INITIAL_MESSAGES)
    const [newMessage, setNewMessage] = useState("")
    const [selectedBuilding, setSelectedBuilding] = useState("all")
    const [sendingMessage, setSendingMessage] = useState(false)
    const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)

    useEffect(() => {
        if (!loading && !user) {
            router.push("/login")
            return
        }

        // Redirect non-admins to tenant dashboard
        if (!loading && user && !isAdmin) {
            router.push("/dashboard")
        }
    }, [user, isAdmin, loading, router])

    const handleLogout = async () => {
        await logout()
        router.push("/")
    }

    const handleSendMessage = async () => {
        if (!newMessage.trim()) return

        setSendingMessage(true)

        // Simulate sending (in real app would save to Firestore)
        setTimeout(() => {
            const message = {
                id: Date.now().toString(),
                building: selectedBuilding,
                content: newMessage,
                sender: user?.email?.split('@')[0] || 'Admin',
                timestamp: new Date(),
                pinned: false,
            }
            setMessages([message, ...messages])
            setNewMessage("")
            setSendingMessage(false)
        }, 500)
    }

    const handleDeleteMessage = (messageId: string) => {
        setMessages(messages.filter(m => m.id !== messageId))
        setDeleteConfirm(null)
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        )
    }

    if (!isAdmin) {
        return null
    }

    // Stats for overview
    const totalTenants = MOCK_TENANTS.length
    const totalBalance = MOCK_TENANTS.reduce((sum, t) => sum + t.balance, 0)
    const pendingMaintenance = MOCK_MAINTENANCE.filter(m => m.status === 'pending').length
    const capitolViewTenants = MOCK_TENANTS.filter(t => t.buildingId === 'capitol-view').length
    const castleberryTenants = MOCK_TENANTS.filter(t => t.buildingId === 'castleberry-hill').length

    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <header className="bg-primary text-primary-foreground p-4">
                <div className="max-w-6xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                            <span className="text-xl font-serif">k</span>
                        </div>
                        <div>
                            <h1 className="font-semibold">Koncept House Admin</h1>
                            <p className="text-xs opacity-80">{user?.email}</p>
                        </div>
                    </div>
                    <Button variant="ghost" size="sm" onClick={handleLogout} className="text-primary-foreground hover:bg-white/20">
                        <LogOut className="w-4 h-4 mr-2" />
                        Logout
                    </Button>
                </div>
            </header>

            {/* Demo Mode Banner */}
            {isDemo && (
                <div className="bg-yellow-500/20 border-b border-yellow-500/30 p-2 text-center text-sm">
                    🎭 Demo Mode - Configure Firebase for real data
                </div>
            )}

            {/* Main Content */}
            <main className="max-w-6xl mx-auto p-4">
                <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
                    <TabsList className="bg-card border border-border">
                        <TabsTrigger value="overview">Overview</TabsTrigger>
                        <TabsTrigger value="messages">Messages</TabsTrigger>
                        <TabsTrigger value="tenants">Tenants</TabsTrigger>
                        <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
                        <TabsTrigger value="buildings">Buildings</TabsTrigger>
                    </TabsList>

                    {/* Overview Tab */}
                    <TabsContent value="overview" className="space-y-6">
                        {/* Stats Grid */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <Card className="p-4 space-y-2">
                                <div className="flex items-center gap-2 text-muted-foreground">
                                    <Users className="w-4 h-4" />
                                    <span className="text-xs uppercase tracking-wider">Total Tenants</span>
                                </div>
                                <p className="text-3xl font-semibold">{totalTenants}</p>
                            </Card>

                            <Card className="p-4 space-y-2">
                                <div className="flex items-center gap-2 text-muted-foreground">
                                    <DollarSign className="w-4 h-4" />
                                    <span className="text-xs uppercase tracking-wider">Outstanding</span>
                                </div>
                                <p className="text-3xl font-semibold">${totalBalance.toLocaleString()}</p>
                            </Card>

                            <Card className="p-4 space-y-2">
                                <div className="flex items-center gap-2 text-muted-foreground">
                                    <Wrench className="w-4 h-4" />
                                    <span className="text-xs uppercase tracking-wider">Open Requests</span>
                                </div>
                                <p className="text-3xl font-semibold">{pendingMaintenance}</p>
                            </Card>

                            <Card className="p-4 space-y-2 cursor-pointer hover:bg-accent" onClick={() => setActiveTab("messages")}>
                                <div className="flex items-center gap-2 text-muted-foreground">
                                    <MessageSquare className="w-4 h-4" />
                                    <span className="text-xs uppercase tracking-wider">Messages</span>
                                </div>
                                <p className="text-3xl font-semibold">{messages.length}</p>
                            </Card>
                        </div>

                        {/* Buildings Overview */}
                        <div className="grid md:grid-cols-2 gap-4">
                            <Card className="p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="font-semibold">Capitol View</h3>
                                    <span className="text-sm text-muted-foreground">{capitolViewTenants} tenants</span>
                                </div>
                                <div className="space-y-2 text-sm text-muted-foreground">
                                    <p>Capitol View, Atlanta, GA</p>
                                    <p>28 Total Units</p>
                                </div>
                            </Card>

                            <Card className="p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="font-semibold">Castleberry Hill</h3>
                                    <span className="text-sm text-muted-foreground">{castleberryTenants} tenants</span>
                                </div>
                                <div className="space-y-2 text-sm text-muted-foreground">
                                    <p>Castleberry Hill, Atlanta, GA</p>
                                    <p>28 Total Units</p>
                                </div>
                            </Card>
                        </div>

                        {/* Recent Maintenance */}
                        <Card className="p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="font-semibold">Recent Maintenance Requests</h3>
                                <Button variant="ghost" size="sm" onClick={() => setActiveTab("maintenance")}>
                                    View All <ChevronRight className="w-4 h-4 ml-1" />
                                </Button>
                            </div>
                            <div className="space-y-3">
                                {MOCK_MAINTENANCE.slice(0, 3).map((request) => (
                                    <div key={request.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                                        <div>
                                            <p className="font-medium text-sm">{request.issue}</p>
                                            <p className="text-xs text-muted-foreground">
                                                {request.tenant} • Unit {request.unit} • {request.building}
                                            </p>
                                        </div>
                                        <span className={`text-xs px-2 py-1 rounded-full ${request.status === 'completed' ? 'bg-green-500/20 text-green-600' :
                                                request.status === 'in_progress' ? 'bg-yellow-500/20 text-yellow-600' :
                                                    'bg-red-500/20 text-red-600'
                                            }`}>
                                            {request.status === 'in_progress' ? 'In Progress' :
                                                request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </Card>
                    </TabsContent>

                    {/* Messages Tab */}
                    <TabsContent value="messages" className="space-y-6">
                        {/* Compose Message */}
                        <Card className="p-6 space-y-4">
                            <h3 className="font-semibold flex items-center gap-2">
                                <Send className="w-4 h-4" />
                                Send Message to Tenants
                            </h3>

                            <div className="space-y-4">
                                <div className="flex gap-4">
                                    <div className="w-48">
                                        <Select value={selectedBuilding} onValueChange={setSelectedBuilding}>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select building" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">All Buildings</SelectItem>
                                                <SelectItem value="capitol-view">Capitol View</SelectItem>
                                                <SelectItem value="castleberry-hill">Castleberry Hill</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <Textarea
                                    placeholder="Type your message to tenants..."
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    className="min-h-[100px]"
                                />

                                <div className="flex justify-end">
                                    <Button
                                        onClick={handleSendMessage}
                                        disabled={!newMessage.trim() || sendingMessage}
                                    >
                                        {sendingMessage ? (
                                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        ) : (
                                            <Send className="w-4 h-4 mr-2" />
                                        )}
                                        Send Message
                                    </Button>
                                </div>
                            </div>
                        </Card>

                        {/* Message History */}
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="font-semibold">Message History</h3>
                                <span className="text-sm text-muted-foreground">{messages.length} messages</span>
                            </div>

                            <Card className="divide-y divide-border">
                                {messages.length === 0 ? (
                                    <div className="p-8 text-center text-muted-foreground">
                                        <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-50" />
                                        <p>No messages yet</p>
                                    </div>
                                ) : (
                                    messages.map((message) => (
                                        <div key={message.id} className="p-4">
                                            <div className="flex items-start justify-between gap-4">
                                                <div className="flex-1 space-y-2">
                                                    <div className="flex items-center gap-2 flex-wrap">
                                                        <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">
                                                            {BUILDINGS[message.building as keyof typeof BUILDINGS]}
                                                        </span>
                                                        <span className="text-xs text-muted-foreground">
                                                            {message.timestamp.toLocaleDateString()} at {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                        </span>
                                                        <span className="text-xs text-muted-foreground">
                                                            by {message.sender}
                                                        </span>
                                                    </div>
                                                    <p className="text-sm">{message.content}</p>
                                                </div>

                                                <div className="flex-shrink-0">
                                                    {deleteConfirm === message.id ? (
                                                        <div className="flex items-center gap-2">
                                                            <Button
                                                                variant="destructive"
                                                                size="sm"
                                                                onClick={() => handleDeleteMessage(message.id)}
                                                            >
                                                                Confirm
                                                            </Button>
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() => setDeleteConfirm(null)}
                                                            >
                                                                Cancel
                                                            </Button>
                                                        </div>
                                                    ) : (
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            className="text-muted-foreground hover:text-destructive"
                                                            onClick={() => setDeleteConfirm(message.id)}
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </Button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </Card>
                        </div>
                    </TabsContent>

                    {/* Tenants Tab */}
                    <TabsContent value="tenants" className="space-y-6">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-semibold">All Tenants</h2>
                            <Button size="sm">Add Tenant</Button>
                        </div>

                        <Card className="divide-y divide-border">
                            {MOCK_TENANTS.map((tenant) => (
                                <div key={tenant.id} className="p-4 flex items-center justify-between">
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2">
                                            <p className="font-medium">{tenant.firstName} {tenant.lastName}</p>
                                            {tenant.businessName && (
                                                <span className="text-xs bg-muted px-2 py-0.5 rounded">{tenant.businessName}</span>
                                            )}
                                        </div>
                                        <p className="text-sm text-muted-foreground">
                                            Unit {tenant.unitNumber} • {BUILDINGS[tenant.buildingId as keyof typeof BUILDINGS]} • {tenant.email}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className={`font-medium ${tenant.balance > 0 ? 'text-red-500' : 'text-green-500'}`}>
                                            ${tenant.balance.toLocaleString()}
                                        </p>
                                        <p className="text-xs text-muted-foreground">Balance</p>
                                    </div>
                                </div>
                            ))}
                        </Card>
                    </TabsContent>

                    {/* Maintenance Tab */}
                    <TabsContent value="maintenance" className="space-y-6">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-semibold">Maintenance Requests</h2>
                            <div className="flex gap-2">
                                <Button variant="outline" size="sm">Filter</Button>
                                <Button size="sm">Export</Button>
                            </div>
                        </div>

                        <Card className="divide-y divide-border">
                            {MOCK_MAINTENANCE.map((request) => (
                                <div key={request.id} className="p-4 flex items-center justify-between">
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2">
                                            <p className="font-medium">{request.issue}</p>
                                            <span className={`text-xs px-2 py-0.5 rounded ${request.priority === 'high' ? 'bg-red-500/20 text-red-600' :
                                                    request.priority === 'medium' ? 'bg-yellow-500/20 text-yellow-600' :
                                                        'bg-gray-500/20 text-gray-600'
                                                }`}>
                                                {request.priority}
                                            </span>
                                        </div>
                                        <p className="text-sm text-muted-foreground">
                                            {request.tenant} • Unit {request.unit} • {request.building} • {request.date}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className={`text-xs px-3 py-1 rounded-full ${request.status === 'completed' ? 'bg-green-500/20 text-green-600' :
                                                request.status === 'in_progress' ? 'bg-yellow-500/20 text-yellow-600' :
                                                    'bg-muted text-muted-foreground'
                                            }`}>
                                            {request.status === 'in_progress' ? 'In Progress' :
                                                request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                                        </span>
                                        <Button variant="outline" size="sm">Update</Button>
                                    </div>
                                </div>
                            ))}
                        </Card>
                    </TabsContent>

                    {/* Buildings Tab */}
                    <TabsContent value="buildings" className="space-y-6">
                        <h2 className="text-lg font-semibold">Buildings</h2>

                        <div className="grid md:grid-cols-2 gap-6">
                            <Card className="p-6 space-y-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                                        <Building2 className="w-6 h-6 text-primary" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold">Koncept House Capitol View</h3>
                                        <p className="text-sm text-muted-foreground">Capitol View, Atlanta, GA</p>
                                    </div>
                                </div>
                                <div className="grid grid-cols-3 gap-4 text-center">
                                    <div>
                                        <p className="text-2xl font-semibold">28</p>
                                        <p className="text-xs text-muted-foreground">Total Units</p>
                                    </div>
                                    <div>
                                        <p className="text-2xl font-semibold">{capitolViewTenants}</p>
                                        <p className="text-xs text-muted-foreground">Occupied</p>
                                    </div>
                                    <div>
                                        <p className="text-2xl font-semibold">{28 - capitolViewTenants}</p>
                                        <p className="text-xs text-muted-foreground">Vacant</p>
                                    </div>
                                </div>
                                <Button variant="outline" className="w-full">View Details</Button>
                            </Card>

                            <Card className="p-6 space-y-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                                        <Building2 className="w-6 h-6 text-primary" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold">Koncept House Castleberry Hill</h3>
                                        <p className="text-sm text-muted-foreground">Castleberry Hill, Atlanta, GA</p>
                                    </div>
                                </div>
                                <div className="grid grid-cols-3 gap-4 text-center">
                                    <div>
                                        <p className="text-2xl font-semibold">28</p>
                                        <p className="text-xs text-muted-foreground">Total Units</p>
                                    </div>
                                    <div>
                                        <p className="text-2xl font-semibold">{castleberryTenants}</p>
                                        <p className="text-xs text-muted-foreground">Occupied</p>
                                    </div>
                                    <div>
                                        <p className="text-2xl font-semibold">{28 - castleberryTenants}</p>
                                        <p className="text-xs text-muted-foreground">Vacant</p>
                                    </div>
                                </div>
                                <Button variant="outline" className="w-full">View Details</Button>
                            </Card>
                        </div>
                    </TabsContent>
                </Tabs>
            </main>
        </div>
    )
}
