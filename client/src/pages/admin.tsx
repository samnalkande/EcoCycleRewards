import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Users,
  Package,
  Coins,
  TrendingUp,
  CheckCircle,
  XCircle,
  Calendar,
  Leaf,
  LogOut,
  Home,
} from "lucide-react";
import type { User, EwasteSubmission, Pickup } from "@shared/schema";
import { Logo } from "@/components/Logo";
import { Footer } from "@/components/Footer";
import { Link } from "wouter";

export default function Admin() {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [selectedSubmission, setSelectedSubmission] = useState<EwasteSubmission | null>(null);
  const [actualWeight, setActualWeight] = useState("");
  const [pickupStatus, setPickupStatus] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [pickupDialogOpen, setPickupDialogOpen] = useState(false);
  const [selectedPickup, setSelectedPickup] = useState<Pickup | null>(null);
  const [scheduledDate, setScheduledDate] = useState("");
  const [driverName, setDriverName] = useState("");
  const [driverPhone, setDriverPhone] = useState("");

  // Redirect if not authenticated or not admin
  useEffect(() => {
    if (!authLoading && (!user || !user.isAdmin)) {
      toast({
        title: "Unauthorized",
        description: "Access denied. Admin privileges required.",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/";
      }, 1000);
    }
  }, [user, authLoading, toast]);

  // Fetch all users
  const { data: users = [], isLoading: usersLoading } = useQuery<User[]>({
    queryKey: ["/api/admin/users"],
    enabled: !!user?.isAdmin,
  });

  // Fetch all submissions
  const { data: submissions = [], isLoading: submissionsLoading } = useQuery<EwasteSubmission[]>({
    queryKey: ["/api/admin/submissions"],
    enabled: !!user?.isAdmin,
  });

  // Fetch all pickups
  const { data: pickups = [], isLoading: pickupsLoading } = useQuery<Pickup[]>({
    queryKey: ["/api/admin/pickups"],
    enabled: !!user?.isAdmin,
  });

  // Calculate stats
  const totalUsers = users.length;
  const pendingSubmissions = submissions.filter((s) => s.status === "pending").length;
  const totalTokensDistributed = users.reduce((sum, u) => sum + (u.totalTokens || 0), 0);
  const totalWeight = submissions.reduce(
    (sum, s) =>
      sum + parseFloat(String(s.actualWeight || s.estimatedWeight || 0)),
    0
  );

  // Approve submission mutation
  const approveMutation = useMutation({
    mutationFn: async ({
      submissionId,
      weight,
    }: {
      submissionId: string;
      weight: number;
    }) => {
      const response = await apiRequest("POST", `/api/admin/submissions/${submissionId}/approve`, {
        actualWeight: weight,
      });
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Submission approved and tokens distributed.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/submissions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      setDialogOpen(false);
      setSelectedSubmission(null);
      setActualWeight("");
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message || "Failed to approve submission.",
        variant: "destructive",
      });
    },
  });

  // Reject submission mutation
  const rejectMutation = useMutation({
    mutationFn: async (submissionId: string) => {
      const response = await apiRequest("POST", `/api/admin/submissions/${submissionId}/reject`, {});
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Submission rejected.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/submissions"] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message || "Failed to reject submission.",
        variant: "destructive",
      });
    },
  });

  // Update pickup mutation
  const updatePickupMutation = useMutation({
    mutationFn: async ({
      pickupId,
      data,
    }: {
      pickupId: string;
      data: any;
    }) => {
      const response = await apiRequest("PATCH", `/api/admin/pickups/${pickupId}`, data);
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Pickup updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/pickups"] });
      setPickupDialogOpen(false);
      setSelectedPickup(null);
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message || "Failed to update pickup.",
        variant: "destructive",
      });
    },
  });

  const handleApprove = (submission: EwasteSubmission) => {
    setSelectedSubmission(submission);
    setActualWeight(String(submission.estimatedWeight));
    setDialogOpen(true);
  };

  const confirmApprove = () => {
    if (selectedSubmission && actualWeight) {
      approveMutation.mutate({
        submissionId: selectedSubmission.id,
        weight: parseFloat(actualWeight),
      });
    }
  };

  const handleReject = (submissionId: string) => {
    if (confirm("Are you sure you want to reject this submission?")) {
      rejectMutation.mutate(submissionId);
    }
  };

  const handleUpdatePickup = (pickup: Pickup) => {
    setSelectedPickup(pickup);
    setPickupStatus(pickup.status);
    setScheduledDate(pickup.scheduledDate ? new Date(pickup.scheduledDate).toISOString().slice(0, 16) : "");
    setDriverName(pickup.driverName || "");
    setDriverPhone(pickup.driverPhone || "");
    setPickupDialogOpen(true);
  };

  const confirmUpdatePickup = () => {
    if (selectedPickup) {
      updatePickupMutation.mutate({
        pickupId: selectedPickup.id,
        data: {
          status: pickupStatus,
          scheduledDate: scheduledDate ? new Date(scheduledDate).toISOString() : null,
          driverName: driverName || null,
          driverPhone: driverPhone || null,
          completedDate: pickupStatus === "completed" ? new Date().toISOString() : null,
        },
      });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-chart-2 text-white">{status}</Badge>;
      case "approved":
        return <Badge className="bg-chart-2 text-white">{status}</Badge>;
      case "in_transit":
        return <Badge className="bg-blue-500 text-white">in transit</Badge>;
      case "scheduled":
        return <Badge className="bg-chart-3 text-white">{status}</Badge>;
      case "pending":
        return <Badge className="bg-chart-4 text-white">{status}</Badge>;
      case "rejected":
      case "cancelled":
        return <Badge className="bg-destructive text-white">{status}</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user?.isAdmin) return null;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Logo size="md" showText={true} />
            <div className="border-l border-border pl-3 ml-1">
              <h1 className="font-display text-xl font-bold text-foreground">
                Admin Panel
              </h1>
              <p className="text-xs text-muted-foreground">Management Dashboard</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/">
              <Button
                variant="outline"
                size="sm"
                data-testid="button-dashboard"
              >
                <Home className="w-4 h-4 mr-2" />
                Dashboard
              </Button>
            </Link>
            <Button
              variant="ghost"
              onClick={() => window.location.href = "/api/logout"}
              data-testid="button-logout"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="hover-elevate" data-testid="card-stat-users">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Users className="w-4 h-4" />
                Total Users
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-display font-bold text-foreground">
                {totalUsers}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Registered accounts</p>
            </CardContent>
          </Card>

          <Card className="hover-elevate" data-testid="card-stat-pending">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Package className="w-4 h-4" />
                Pending Pickups
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-display font-bold text-chart-4">
                {pendingSubmissions}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Awaiting review</p>
            </CardContent>
          </Card>

          <Card className="hover-elevate" data-testid="card-stat-tokens">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Coins className="w-4 h-4" />
                Tokens Distributed
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-display font-bold text-chart-3">
                {totalTokensDistributed.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Total rewards</p>
            </CardContent>
          </Card>

          <Card className="hover-elevate" data-testid="card-stat-weight">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                E-Waste Collected
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-display font-bold text-foreground">
                {totalWeight.toFixed(1)} kg
              </div>
              <p className="text-xs text-muted-foreground mt-1">Total weight</p>
            </CardContent>
          </Card>
        </div>

        {/* E-Waste Submissions Table */}
        <Card className="mb-8" data-testid="card-submissions-table">
          <CardHeader>
            <CardTitle className="text-2xl">E-Waste Submissions</CardTitle>
            <CardDescription>Review and approve user submissions</CardDescription>
          </CardHeader>
          <CardContent>
            {submissionsLoading ? (
              <div className="text-center py-8">
                <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                <p className="text-sm text-muted-foreground">Loading submissions...</p>
              </div>
            ) : submissions.length === 0 ? (
              <div className="text-center py-12">
                <Package className="w-16 h-16 text-muted-foreground/40 mx-auto mb-4" />
                <p className="text-muted-foreground">No submissions found</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User ID</TableHead>
                      <TableHead>Item Type</TableHead>
                      <TableHead>Est. Weight</TableHead>
                      <TableHead>Act. Weight</TableHead>
                      <TableHead>Tokens</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {submissions.map((submission) => (
                      <TableRow key={submission.id} data-testid={`row-submission-${submission.id}`}>
                        <TableCell className="font-mono text-xs">
                          {submission.userId.slice(0, 8)}...
                        </TableCell>
                        <TableCell className="font-medium">{submission.itemType}</TableCell>
                        <TableCell>{submission.estimatedWeight} kg</TableCell>
                        <TableCell>
                          {submission.actualWeight ? `${submission.actualWeight} kg` : "-"}
                        </TableCell>
                        <TableCell className="font-bold text-chart-3">
                          {submission.tokensEarned}
                        </TableCell>
                        <TableCell>{getStatusBadge(submission.status)}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {new Date(submission.createdAt!).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-right">
                          {submission.status === "pending" && (
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                size="sm"
                                variant="default"
                                onClick={() => handleApprove(submission)}
                                data-testid={`button-approve-${submission.id}`}
                              >
                                <CheckCircle className="w-4 h-4 mr-1" />
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleReject(submission.id)}
                                data-testid={`button-reject-${submission.id}`}
                              >
                                <XCircle className="w-4 h-4 mr-1" />
                                Reject
                              </Button>
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pickups Management */}
        <Card className="mb-8" data-testid="card-pickups-table">
          <CardHeader>
            <CardTitle className="text-2xl flex items-center gap-2">
              <Calendar className="w-6 h-6" />
              Pickup Scheduling
            </CardTitle>
            <CardDescription>Manage and schedule pickups</CardDescription>
          </CardHeader>
          <CardContent>
            {pickupsLoading ? (
              <div className="text-center py-8">
                <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                <p className="text-sm text-muted-foreground">Loading pickups...</p>
              </div>
            ) : pickups.length === 0 ? (
              <div className="text-center py-12">
                <Calendar className="w-16 h-16 text-muted-foreground/40 mx-auto mb-4" />
                <p className="text-muted-foreground">No pickups scheduled</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Pickup ID</TableHead>
                      <TableHead>User ID</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Scheduled Date</TableHead>
                      <TableHead>Driver</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pickups.map((pickup) => (
                      <TableRow key={pickup.id} data-testid={`row-pickup-${pickup.id}`}>
                        <TableCell className="font-mono text-xs">
                          {pickup.id.slice(0, 8)}...
                        </TableCell>
                        <TableCell className="font-mono text-xs">
                          {pickup.userId.slice(0, 8)}...
                        </TableCell>
                        <TableCell>{getStatusBadge(pickup.status)}</TableCell>
                        <TableCell className="text-sm">
                          {pickup.scheduledDate
                            ? new Date(pickup.scheduledDate).toLocaleString()
                            : "-"}
                        </TableCell>
                        <TableCell>{pickup.driverName || "-"}</TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleUpdatePickup(pickup)}
                            data-testid={`button-update-pickup-${pickup.id}`}
                          >
                            Update
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Users Table */}
        <Card data-testid="card-users-table">
          <CardHeader>
            <CardTitle className="text-2xl">User Management</CardTitle>
            <CardDescription>View all registered users and their activity</CardDescription>
          </CardHeader>
          <CardContent>
            {usersLoading ? (
              <div className="text-center py-8">
                <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                <p className="text-sm text-muted-foreground">Loading users...</p>
              </div>
            ) : users.length === 0 ? (
              <div className="text-center py-12">
                <Users className="w-16 h-16 text-muted-foreground/40 mx-auto mb-4" />
                <p className="text-muted-foreground">No users found</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Email</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Total Tokens</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Joined</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((u) => (
                      <TableRow key={u.id} data-testid={`row-user-${u.id}`}>
                        <TableCell className="font-medium">{u.email || "-"}</TableCell>
                        <TableCell>
                          {u.firstName || u.lastName
                            ? `${u.firstName || ""} ${u.lastName || ""}`.trim()
                            : "-"}
                        </TableCell>
                        <TableCell className="font-bold text-chart-3">
                          {u.totalTokens || 0}
                        </TableCell>
                        <TableCell>
                          {u.isAdmin ? (
                            <Badge className="bg-primary text-primary-foreground">Admin</Badge>
                          ) : (
                            <Badge variant="secondary">User</Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {new Date(u.createdAt!).toLocaleDateString()}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Approve Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent data-testid="dialog-approve">
          <DialogHeader>
            <DialogTitle>Approve Submission</DialogTitle>
            <DialogDescription>
              Enter the actual weight collected to calculate and distribute tokens
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="actualWeight">Actual Weight (kg)</Label>
              <Input
                id="actualWeight"
                type="number"
                step="0.1"
                min="0.1"
                value={actualWeight}
                onChange={(e) => setActualWeight(e.target.value)}
                placeholder="Enter actual weight"
                data-testid="input-actual-weight"
              />
            </div>
            {selectedSubmission && actualWeight && (
              <div className="p-4 rounded-lg bg-primary/5 border border-primary/10">
                <p className="text-sm text-muted-foreground mb-1">Tokens to be awarded:</p>
                <p className="text-2xl font-display font-bold text-chart-3">
                  {(() => {
                    const weight = parseFloat(actualWeight);
                    if (weight <= 5) return Math.floor(weight * 10);
                    if (weight <= 20) return Math.floor(weight * 15);
                    return Math.floor(weight * 25);
                  })()}
                </p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={confirmApprove}
              disabled={!actualWeight || approveMutation.isPending}
              data-testid="button-confirm-approve"
            >
              {approveMutation.isPending ? "Approving..." : "Approve & Award Tokens"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Update Pickup Dialog */}
      <Dialog open={pickupDialogOpen} onOpenChange={setPickupDialogOpen}>
        <DialogContent data-testid="dialog-update-pickup">
          <DialogHeader>
            <DialogTitle>Update Pickup</DialogTitle>
            <DialogDescription>
              Update pickup status and schedule details
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select value={pickupStatus} onValueChange={setPickupStatus}>
                <SelectTrigger id="status" data-testid="select-pickup-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                  <SelectItem value="in_transit">In Transit</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="scheduledDate">Scheduled Date & Time</Label>
              <Input
                id="scheduledDate"
                type="datetime-local"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                data-testid="input-scheduled-date"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="driverName">Driver Name</Label>
              <Input
                id="driverName"
                value={driverName}
                onChange={(e) => setDriverName(e.target.value)}
                placeholder="John Doe"
                data-testid="input-driver-name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="driverPhone">Driver Phone</Label>
              <Input
                id="driverPhone"
                type="tel"
                value={driverPhone}
                onChange={(e) => setDriverPhone(e.target.value)}
                placeholder="+1234567890"
                data-testid="input-driver-phone"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPickupDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={confirmUpdatePickup}
              disabled={updatePickupMutation.isPending}
              data-testid="button-confirm-update-pickup"
            >
              {updatePickupMutation.isPending ? "Updating..." : "Update Pickup"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
}
