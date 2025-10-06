import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  LinearProgress,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Switch,
  FormControlLabel,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  IconButton,
  Tooltip,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Badge,
  Avatar,
  CircularProgress,
  Stepper,
  Step,
  StepLabel
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  PlayArrow as PlayIcon,
  Stop as StopIcon,
  Refresh as RefreshIcon,
  Timeline as TimelineIcon,
  Speed as SpeedIcon,
  Security as SecurityIcon,
  NetworkCheck as NetworkIcon,
  Psychology as PsychologyIcon,
  Storage as StorageIcon,
  Hub as HubIcon,
  DeviceHub as DeviceHubIcon,
  Router as RouterIcon,
  Cloud as CloudIcon,
  Lock as LockIcon,
  Sync as SyncIcon,
  AccountTree as AccountTreeIcon,
  Info as InfoIcon,
  School as SchoolIcon,
  Visibility as VisibilityIcon,
  Animation as AnimationIcon,
  FlashOn as FlashOnIcon,
  TrendingUp as TrendingUpIcon,
  Group as GroupIcon
} from '@mui/icons-material';
import { useWebSocket } from '../hooks/useWebSocket';

const DistributedSystemsDashboard = () => {
  const [systemStatus, setSystemStatus] = useState(null);
  const [performanceMetrics, setPerformanceMetrics] = useState(null);
  const [logs, setLogs] = useState([]);
  const [demoScenarios, setDemoScenarios] = useState({
    running: false,
    currentScenario: null,
    progress: 0
  });
  const [capSettings, setCapSettings] = useState({
    consistency: 'strong',
    availability: true,
    partitionTolerance: true
  });
  const [conceptDialog, setConceptDialog] = useState({ open: false, concept: null });
  const [networkAnimation, setNetworkAnimation] = useState(false);
  const [visualMetrics, setVisualMetrics] = useState({
    dataTransfers: 0,
    lockAcquisitions: 0,
    replicationEvents: 0,
    consensusRounds: 0
  });

  const { socket, isConnected } = useWebSocket('http://localhost:3001');

  useEffect(() => {
    if (!socket) return;

    socket.on('system_update', (data) => {
      setSystemStatus(data);
    });

    socket.on('performance_metrics', (data) => {
      setPerformanceMetrics(data);
    });

    socket.on('log_message', (message) => {
      setLogs(prev => [...prev.slice(-99), { 
        id: Date.now(), 
        message, 
        timestamp: new Date().toLocaleTimeString() 
      }]);
    });

    return () => {
      socket.off('system_update');
      socket.off('performance_metrics');
      socket.off('log_message');
    };
  }, [socket]);

  const simulateCrash = async (serverId) => {
    try {
      await fetch(`http://localhost:300${serverId}/api/servers/${serverId}/crash`, {
        method: 'POST'
      });
    } catch (error) {
      console.error('Failed to simulate crash:', error);
    }
  };

  const createNetworkPartition = (nodeIds) => {
    if (socket) {
      socket.emit('create_partition', nodeIds);
    }
  };

  const changeConsistencyLevel = (level) => {
    setCapSettings(prev => ({ ...prev, consistency: level }));
    if (socket) {
      socket.emit('change_consistency', level);
    }
  };

  const triggerElection = () => {
    if (socket) {
      socket.emit('trigger_election');
    }
  };

  const runDemoScenario = async (scenarioName) => {
    setDemoScenarios({ running: true, currentScenario: scenarioName, progress: 0 });
    
    switch (scenarioName) {
      case 'leader_election':
        await runLeaderElectionDemo();
        break;
      case 'cap_theorem':
        await runCAPTheoremDemo();
        break;
      case 'consensus':
        await runConsensusDemo();
        break;
      case 'fault_tolerance':
        await runFaultToleranceDemo();
        break;
      default:
        break;
    }
    
    setDemoScenarios({ running: false, currentScenario: null, progress: 0 });
  };

  const runLeaderElectionDemo = async () => {
    const steps = [
      'Starting with 3 healthy servers',
      'Crashing current leader (Server 1)',
      'Triggering Bully Algorithm election',
      'New leader elected',
      'Demonstrating leader recovery'
    ];

    for (let i = 0; i < steps.length; i++) {
      setDemoScenarios(prev => ({ 
        ...prev, 
        progress: ((i + 1) / steps.length) * 100,
        currentStep: steps[i]
      }));
      
      switch (i) {
        case 1:
          await simulateCrash(1);
          break;
        case 2:
          await new Promise(resolve => setTimeout(resolve, 2000));
          triggerElection();
          break;
        default:
          await new Promise(resolve => setTimeout(resolve, 3000));
      }
    }
  };

  const runCAPTheoremDemo = async () => {
    const steps = [
      'Setting strong consistency',
      'Creating network partition',
      'Demonstrating consistency vs availability trade-off',
      'Healing partition',
      'Showing eventual consistency'
    ];

    for (let i = 0; i < steps.length; i++) {
      setDemoScenarios(prev => ({ 
        ...prev, 
        progress: ((i + 1) / steps.length) * 100,
        currentStep: steps[i]
      }));
      
      switch (i) {
        case 0:
          changeConsistencyLevel('strong');
          break;
        case 1:
          createNetworkPartition([2, 3]);
          break;
        case 3:
          if (socket) socket.emit('heal_partition');
          break;
        case 4:
          changeConsistencyLevel('eventual');
          break;
        default:
          break;
      }
      
      await new Promise(resolve => setTimeout(resolve, 4000));
    }
  };

  const runConsensusDemo = async () => {
    // Simulate distributed consensus scenarios
    const steps = [
      'Initiating distributed transaction',
      'Acquiring distributed locks',
      'Replicating data across nodes',
      'Handling concurrent requests',
      'Demonstrating ACID properties'
    ];

    for (let i = 0; i < steps.length; i++) {
      setDemoScenarios(prev => ({ 
        ...prev, 
        progress: ((i + 1) / steps.length) * 100,
        currentStep: steps[i]
      }));
      await new Promise(resolve => setTimeout(resolve, 2500));
    }
  };

  const runFaultToleranceDemo = async () => {
    const steps = [
      'Normal operation with 3 nodes',
      'Simulating node failure',
      'Automatic failover',
      'Data replication continues',
      'Node recovery and rejoin'
    ];

    for (let i = 0; i < steps.length; i++) {
      setDemoScenarios(prev => ({ 
        ...prev, 
        progress: ((i + 1) / steps.length) * 100,
        currentStep: steps[i]
      }));
      
      if (i === 1) {
        await simulateCrash(2);
      }
      
      await new Promise(resolve => setTimeout(resolve, 3000));
    }
  };

  const concepts = {
    'leader_election': {
      title: '👑 Leader Election (Bully Algorithm)',
      description: 'The Bully Algorithm is a method for dynamically electing a coordinator node in a distributed system.',
      steps: [
        'When a node notices the leader has failed, it initiates an election',
        'The node sends ELECTION messages to all higher-numbered nodes',
        'If no higher node responds, this node becomes the leader',
        'If a higher node responds, it takes over the election process',
        'The highest numbered active node becomes the new leader'
      ],
      benefits: ['Automatic failover', 'No single point of failure', 'Simple to implement', 'Deterministic leader selection']
    },
    'cap_theorem': {
      title: '📊 CAP Theorem',
      description: 'CAP Theorem states that in a distributed system, you can only guarantee 2 out of 3: Consistency, Availability, and Partition tolerance.',
      steps: [
        'Consistency: All nodes see the same data simultaneously',
        'Availability: System remains operational even if nodes fail',
        'Partition tolerance: System continues despite network failures',
        'When partitions occur, choose consistency OR availability',
        'Most systems choose AP (availability + partition tolerance)'
      ],
      benefits: ['Helps design trade-offs', 'Guides system architecture', 'Explains distributed system limitations']
    },
    'consensus': {
      title: '🤝 Distributed Consensus',
      description: 'Consensus algorithms ensure all nodes in a distributed system agree on a single data value or state.',
      steps: [
        'Proposal phase: A node proposes a value',
        'Promise phase: Other nodes promise to accept',
        'Accept phase: Proposer sends accept request',
        'Acknowledgment: Nodes acknowledge acceptance',
        'Commit: Value is committed across all nodes'
      ],
      benefits: ['Data consistency', 'Fault tolerance', 'Prevents split-brain scenarios', 'Ensures system integrity']
    },
    'fault_tolerance': {
      title: '🛡️ Fault Tolerance',
      description: 'Fault tolerance is the ability of a system to continue operating properly in the event of component failures.',
      steps: [
        'Detection: System monitors node health',
        'Isolation: Failed nodes are isolated from the cluster',
        'Recovery: Backup systems take over failed components',
        'Replication: Data is replicated to prevent loss',
        'Healing: Failed nodes can rejoin when recovered'
      ],
      benefits: ['High availability', 'Data preservation', 'Automatic recovery', 'Business continuity']
    }
  };

  const showConceptExplanation = (concept) => {
    setConceptDialog({ open: true, concept });
  };

  const NetworkTopologyVisualization = () => {
    const servers = [1, 2, 3];
    const positions = {
      1: { x: 50, y: 20 },
      2: { x: 20, y: 80 },
      3: { x: 80, y: 80 }
    };

    return (
      <Box sx={{ position: 'relative', height: 200, bgcolor: 'background.paper', border: 1, borderColor: 'grey.300', borderRadius: 1 }}>
        <svg width="100%" height="100%" style={{ position: 'absolute' }}>
          {/* Connection lines */}
          {servers.map(fromServer => 
            servers.filter(toServer => toServer > fromServer).map(toServer => {
              const from = positions[fromServer];
              const to = positions[toServer];
              const isActive = systemStatus?.serverId === fromServer || systemStatus?.serverId === toServer;
              
              return (
                <line
                  key={`${fromServer}-${toServer}`}
                  x1={`${from.x}%`}
                  y1={`${from.y}%`}
                  x2={`${to.x}%`}
                  y2={`${to.y}%`}
                  stroke={isActive ? '#4caf50' : '#ccc'}
                  strokeWidth={isActive ? 3 : 1}
                  strokeDasharray={networkAnimation ? '5,5' : 'none'}
                >
                  {networkAnimation && (
                    <animate attributeName="stroke-dashoffset" values="0;10" dur="1s" repeatCount="indefinite" />
                  )}
                </line>
              );
            })
          )}
        </svg>

        {/* Server nodes */}
        {servers.map(serverId => {
          const pos = positions[serverId];
          const server = serverId === systemStatus?.serverId 
            ? { serverId: systemStatus.serverId, isOnline: systemStatus.isOnline, isLeader: systemStatus.isLeader }
            : systemStatus?.peers?.find(p => p.serverId === serverId) || { serverId, isOnline: false, isLeader: false };

          return (
            <Box
              key={serverId}
              sx={{
                position: 'absolute',
                left: `${pos.x}%`,
                top: `${pos.y}%`,
                transform: 'translate(-50%, -50%)',
                textAlign: 'center'
              }}
            >
              <Avatar
                sx={{
                  bgcolor: server.isLeader ? 'success.main' : server.isOnline ? 'primary.main' : 'error.main',
                  width: 40,
                  height: 40,
                  mb: 1,
                  border: server.isLeader ? '3px solid gold' : 'none',
                  animation: server.isLeader && networkAnimation ? 'pulse 2s infinite' : 'none',
                  '@keyframes pulse': {
                    '0%': { transform: 'scale(1)' },
                    '50%': { transform: 'scale(1.1)' },
                    '100%': { transform: 'scale(1)' }
                  }
                }}
              >
                {server.isLeader ? '👑' : '🖥️'}
              </Avatar>
              <Typography variant="caption" display="block">
                Server {serverId}
              </Typography>
              <Chip
                label={server.isOnline ? 'Online' : 'Offline'}
                size="small"
                color={server.isOnline ? 'success' : 'error'}
                sx={{ fontSize: '0.6rem', height: 16 }}
              />
            </Box>
          );
        })}
      </Box>
    );
  };

  const getServerStatusColor = (server) => {
    if (!server.isOnline) return 'error';
    if (server.isLeader) return 'success';
    return 'info';
  };

  const getConsistencyLevelColor = (level) => {
    switch (level) {
      case 'strong': return 'success';
      case 'eventual': return 'warning';
      case 'weak': return 'error';
      default: return 'default';
    }
  };

  if (!systemStatus) {
    return (
      <Box p={3}>
        <Typography variant="h4" gutterBottom>
          🎯 Distributed Systems Dashboard
        </Typography>
        <Alert severity="info">Connecting to distributed system...</Alert>
      </Box>
    );
  }

  return (
    <Box p={3}>
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
        <Typography variant="h4" gutterBottom>
          🎯 Distributed Systems Showcase Dashboard
        </Typography>
        <Box>
          <Tooltip title="Toggle network animation">
            <IconButton 
              onClick={() => setNetworkAnimation(!networkAnimation)}
              color={networkAnimation ? "primary" : "default"}
            >
              <AnimationIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Educational concepts">
            <IconButton onClick={() => showConceptExplanation('overview')}>
              <SchoolIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>
      
      <Alert severity="info" sx={{ mb: 3 }} icon={<InfoIcon />}>
        <Typography variant="body2">
          🎓 <strong>Professor Demo Mode:</strong> This dashboard showcases advanced distributed systems concepts including 
          Leader Election, CAP Theorem, Event Sourcing, Vector Clocks, Circuit Breakers, and Distributed Consensus algorithms.
        </Typography>
      </Alert>
      
      <Grid container spacing={3}>
        {/* Network Topology Visualization */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="between" mb={2}>
                <Typography variant="h6">
                  <DeviceHubIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                  Network Topology & Cluster Status
                </Typography>
                <Tooltip title="Real-time network visualization showing server connections and data flow">
                  <IconButton size="small" onClick={() => showConceptExplanation('topology')}>
                    <InfoIcon />
                  </IconButton>
                </Tooltip>
              </Box>
              <NetworkTopologyVisualization />
              
              <Box mt={2}>
                <Typography variant="subtitle2" gutterBottom>Legend:</Typography>
                <Box display="flex" gap={2} flexWrap="wrap">
                  <Chip icon={<Avatar sx={{ bgcolor: 'success.main', width: 20, height: 20 }}>👑</Avatar>} label="Leader Node" size="small" />
                  <Chip icon={<Avatar sx={{ bgcolor: 'primary.main', width: 20, height: 20 }}>🖥️</Avatar>} label="Follower Node" size="small" />
                  <Chip icon={<Avatar sx={{ bgcolor: 'error.main', width: 20, height: 20 }}>🖥️</Avatar>} label="Offline Node" size="small" />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* System Overview */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                <NetworkIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                System Metrics
              </Typography>
              
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <Typography variant="body2" color="textSecondary">Current Leader</Typography>
                  <Chip 
                    label={`Server ${systemStatus.currentLeader || 'None'}`}
                    color={systemStatus.currentLeader ? 'success' : 'error'}
                    icon={<SecurityIcon />}
                  />
                </Grid>
                
                <Grid item xs={12}>
                  <Typography variant="body2" color="textSecondary">Consistency Level</Typography>
                  <Chip 
                    label={systemStatus.consistencyLevel?.toUpperCase() || 'STRONG'}
                    color={getConsistencyLevelColor(systemStatus.consistencyLevel)}
                  />
                </Grid>
                
                <Grid item xs={12}>
                  <Typography variant="body2" color="textSecondary">Vector Clock</Typography>
                  <Box display="flex" alignItems="center" gap={1}>
                    <Typography variant="body1" sx={{ fontFamily: 'monospace', bgcolor: 'grey.100', px: 1, borderRadius: 1 }}>
                      [{systemStatus.vectorClock?.join(', ') || '0, 0, 0'}]
                    </Typography>
                    <Tooltip title="Vector clocks track causal relationships between events in distributed systems">
                      <IconButton size="small" onClick={() => showConceptExplanation('vector_clocks')}>
                        <InfoIcon fontSize="small" />  
                      </IconButton>
                    </Tooltip>
                  </Box>
                </Grid>
                
                <Grid item xs={12}>
                  <Typography variant="body2" color="textSecondary">Data Version</Typography>
                  <Typography variant="h6">{systemStatus.dataVersion || 0}</Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Server Status */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                🖥️ Server Cluster Status
              </Typography>
              
              <Grid container spacing={2}>
                {[1, 2, 3].map(serverId => {
                  const server = serverId === systemStatus.serverId 
                    ? { 
                        serverId: systemStatus.serverId,
                        isOnline: systemStatus.isOnline,
                        isLeader: systemStatus.isLeader,
                        url: `http://localhost:300${systemStatus.serverId}`
                      }
                    : systemStatus.peers?.find(p => p.serverId === serverId) || 
                      { serverId, isOnline: false, isLeader: false };
                  
                  return (
                    <Grid item xs={12} key={serverId}>
                      <Box 
                        display="flex" 
                        alignItems="center" 
                        justifyContent="space-between"
                        p={2}
                        border={1}
                        borderColor="grey.300"
                        borderRadius={1}
                      >
                        <Box display="flex" alignItems="center">
                          <Chip
                            label={`Server ${serverId}`}
                            color={getServerStatusColor(server)}
                            size="small"
                            sx={{ mr: 2 }}
                          />
                          {server.isLeader && (
                            <Chip label="LEADER" color="success" size="small" sx={{ mr: 1 }} />
                          )}
                          <Typography variant="body2">
                            Port: 300{serverId}
                          </Typography>
                        </Box>
                        
                        <Button
                          size="small"
                          variant="outlined"
                          color="error"
                          onClick={() => simulateCrash(serverId)}
                          disabled={!server.isOnline}
                        >
                          Crash
                        </Button>
                      </Box>
                    </Grid>
                  );
                })}
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Performance Metrics */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                <SpeedIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                Performance Metrics
              </Typography>
              
              {performanceMetrics && (
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="textSecondary">Throughput</Typography>
                    <Typography variant="h6">
                      {Math.round(performanceMetrics.server?.throughput?.ops || 0)} ops/sec
                    </Typography>
                  </Grid>
                  
                  <Grid item xs={6}>
                    <Typography variant="body2" color="textSecondary">Avg Response Time</Typography>
                    <Typography variant="h6">
                      {Math.round(performanceMetrics.server?.averageResponseTime || 0)}ms
                    </Typography>
                  </Grid>
                  
                  <Grid item xs={6}>
                    <Typography variant="body2" color="textSecondary">Success Rate</Typography>
                    <Typography variant="h6" color="success.main">
                      {performanceMetrics.server?.successfulOperations || 0}
                    </Typography>
                  </Grid>
                  
                  <Grid item xs={6}>
                    <Typography variant="body2" color="textSecondary">Leader Elections</Typography>
                    <Typography variant="h6">
                      {performanceMetrics.server?.leaderElections || 0}
                    </Typography>
                  </Grid>
                </Grid>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Demo Scenarios */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="between" mb={2}>
                <Typography variant="h6">
                  🎬 Interactive Demo Scenarios
                </Typography>
                <Chip 
                  icon={<SchoolIcon />} 
                  label="Professor Demo Mode" 
                  color="secondary" 
                  variant="outlined" 
                />
              </Box>
              
              <Alert severity="success" sx={{ mb: 2 }}>
                <Typography variant="body2">
                  <strong>🎯 Demo Tip:</strong> Run these scenarios in sequence to show different distributed systems concepts. 
                  Each demo includes automated steps with visual feedback.
                </Typography>
              </Alert>
              
              <Grid container spacing={2} sx={{ mb: 2 }}>
                {[
                  { 
                    key: 'leader_election', 
                    title: '👑 Leader Election (Bully Algorithm)', 
                    desc: 'Demonstrates leader failure and election process',
                    difficulty: 'Intermediate',
                    duration: '~2 min',
                    concepts: ['Bully Algorithm', 'Fault Detection', 'Automatic Failover']
                  },
                  { 
                    key: 'cap_theorem', 
                    title: '📊 CAP Theorem', 
                    desc: 'Shows consistency vs availability trade-offs',
                    difficulty: 'Advanced',
                    duration: '~3 min',
                    concepts: ['Network Partitions', 'Consistency Models', 'Trade-offs']
                  },
                  { 
                    key: 'consensus', 
                    title: '🤝 Distributed Consensus', 
                    desc: 'Demonstrates distributed locking and transactions',
                    difficulty: 'Advanced',
                    duration: '~2.5 min',
                    concepts: ['Ricart-Agrawala', 'Distributed Locks', 'ACID Properties']
                  },
                  { 
                    key: 'fault_tolerance', 
                    title: '🛡️ Fault Tolerance', 
                    desc: 'Shows automatic failover and recovery',
                    difficulty: 'Intermediate',
                    duration: '~3 min',
                    concepts: ['Replication', 'Recovery', 'High Availability']
                  }
                ].map(scenario => (
                  <Grid item xs={12} md={6} key={scenario.key}>
                    <Card 
                      variant="outlined" 
                      sx={{ 
                        height: '100%',
                        border: demoScenarios.currentScenario === scenario.key ? '2px solid #2196f3' : '1px solid #e0e0e0',
                        bgcolor: demoScenarios.currentScenario === scenario.key ? 'action.selected' : 'background.paper'
                      }}
                    >
                      <CardContent>
                        <Box display="flex" alignItems="center" justifyContent="between" mb={1}>
                          <Typography variant="subtitle1" gutterBottom>
                            {scenario.title}
                          </Typography>
                          <Tooltip title="Learn more about this concept">
                            <IconButton size="small" onClick={() => showConceptExplanation(scenario.key)}>
                              <InfoIcon />
                            </IconButton>
                          </Tooltip>
                        </Box>
                        
                        <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                          {scenario.desc}
                        </Typography>

                        <Box display="flex" gap={1} mb={2} flexWrap="wrap">
                          <Chip label={scenario.difficulty} size="small" color="info" />
                          <Chip label={scenario.duration} size="small" variant="outlined" />
                        </Box>

                        <Box mb={2}>
                          <Typography variant="caption" color="textSecondary">Concepts:</Typography>
                          <Box display="flex" gap={0.5} mt={0.5} flexWrap="wrap">
                            {scenario.concepts.map(concept => (
                              <Chip key={concept} label={concept} size="small" variant="outlined" sx={{ fontSize: '0.7rem' }} />
                            ))}
                          </Box>
                        </Box>
                        
                        <Button
                          variant="contained"
                          size="small"
                          fullWidth
                          startIcon={demoScenarios.running ? <StopIcon /> : <PlayIcon />}
                          onClick={() => runDemoScenario(scenario.key)}
                          disabled={demoScenarios.running}
                          color={demoScenarios.currentScenario === scenario.key ? 'secondary' : 'primary'}
                        >
                          {demoScenarios.running && demoScenarios.currentScenario === scenario.key ? 'Running...' : 'Run Demo'}
                        </Button>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>

              {demoScenarios.running && (
                <Card sx={{ mt: 2, bgcolor: 'primary.50' }}>
                  <CardContent>
                    <Box display="flex" alignItems="center" mb={2}>
                      <CircularProgress size={20} sx={{ mr: 2 }} />
                      <Typography variant="h6">
                        Demo Running: {demoScenarios.currentScenario?.replace('_', ' ').toUpperCase()}
                      </Typography>
                    </Box>
                    
                    <LinearProgress 
                      variant="determinate" 
                      value={demoScenarios.progress} 
                      sx={{ mb: 2, height: 8, borderRadius: 1 }}
                    />
                    
                    {demoScenarios.currentStep && (
                      <Alert severity="info" icon={<FlashOnIcon />}>
                        <Typography variant="body2">
                          <strong>Current Step:</strong> {demoScenarios.currentStep}
                        </Typography>
                      </Alert>
                    )}
                  </CardContent>
                </Card>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* CAP Theorem Controls */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                📐 CAP Theorem Demonstration
              </Typography>
              
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Consistency Level</InputLabel>
                    <Select
                      value={capSettings.consistency}
                      label="Consistency Level"
                      onChange={(e) => changeConsistencyLevel(e.target.value)}
                    >
                      <MenuItem value="strong">Strong Consistency</MenuItem>
                      <MenuItem value="eventual">Eventual Consistency</MenuItem>
                      <MenuItem value="weak">Weak Consistency</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                
                <Grid item xs={12}>
                  <Button
                    variant="outlined"
                    onClick={() => createNetworkPartition([2, 3])}
                    sx={{ mr: 1 }}
                  >
                    Create Partition
                  </Button>
                  <Button
                    variant="outlined"
                    onClick={() => socket?.emit('heal_partition')}
                  >
                    Heal Partition
                  </Button>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Circuit Breakers */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                ⚡ Circuit Breaker Status
              </Typography>
              
              {performanceMetrics?.circuitBreakers && Object.entries(performanceMetrics.circuitBreakers).length > 0 ? (
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Service</TableCell>
                        <TableCell>State</TableCell>
                        <TableCell>Success Rate</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {Object.entries(performanceMetrics.circuitBreakers).map(([service, breaker]) => (
                        <TableRow key={service}>
                          <TableCell>{service}</TableCell>
                          <TableCell>
                            <Chip 
                              label={breaker.state} 
                              color={breaker.state === 'CLOSED' ? 'success' : breaker.state === 'OPEN' ? 'error' : 'warning'}
                              size="small"
                            />
                          </TableCell>
                          <TableCell>{breaker.successRate}%</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              ) : (
                <Typography variant="body2" color="textSecondary">
                  No circuit breaker data available
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Event Sourcing Log */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                <StorageIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                Event Sourcing & System Logs
              </Typography>
              
              <Box 
                sx={{ 
                  maxHeight: 300, 
                  overflow: 'auto', 
                  bgcolor: 'grey.50', 
                  p: 2, 
                  borderRadius: 1,
                  fontFamily: 'monospace',
                  fontSize: '0.875rem',
                  lineHeight: 1.4
                }}
              >
                {logs.slice(-20).map(log => (
                  <div key={log.id}>
                    <span style={{ color: '#666', marginRight: '8px' }}>
                      [{log.timestamp}]
                    </span>
                    {log.message}
                  </div>
                ))}
                {logs.length === 0 && (
                  <Typography variant="body2" color="textSecondary">
                    Waiting for system events...
                  </Typography>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Advanced Features */}
        <Grid item xs={12}>
          <Accordion>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="h6">
                <PsychologyIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                Advanced Distributed Systems Features
              </Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Grid container spacing={3}>
                <Grid item xs={12} md={4}>
                  <Typography variant="subtitle1" gutterBottom>Vector Clocks</Typography>
                  <Typography variant="body2" color="textSecondary" paragraph>
                    Causal ordering of events across distributed nodes. Current clock: [{systemStatus.vectorClock?.join(', ') || '0, 0, 0'}]
                  </Typography>
                </Grid>
                
                <Grid item xs={12} md={4}>
                  <Typography variant="subtitle1" gutterBottom>Event Sourcing</Typography>
                  <Typography variant="body2" color="textSecondary" paragraph>
                    All system changes stored as events. Total events: {performanceMetrics?.eventStore?.totalEvents || 0}
                  </Typography>
                </Grid>
                
                <Grid item xs={12} md={4}>
                  <Typography variant="subtitle1" gutterBottom>Distributed Locking</Typography>
                  <Typography variant="body2" color="textSecondary" paragraph>
                    Ricart-Agrawala algorithm for mutual exclusion across nodes.
                  </Typography>
                </Grid>
                
                <Grid item xs={12} md={4}>
                  <Typography variant="subtitle1" gutterBottom>Consensus Algorithm</Typography>
                  <Typography variant="body2" color="textSecondary" paragraph>
                    Bully algorithm for leader election with automatic failover.
                  </Typography>
                </Grid>
                
                <Grid item xs={12} md={4}>
                  <Typography variant="subtitle1" gutterBottom>Circuit Breakers</Typography>
                  <Typography variant="body2" color="textSecondary" paragraph>
                    Prevent cascading failures with automatic service protection.
                  </Typography>
                </Grid>
                
                <Grid item xs={12} md={4}>
                  <Typography variant="subtitle1" gutterBottom>CAP Theorem</Typography>
                  <Typography variant="body2" color="textSecondary" paragraph>
                    Configurable consistency levels with partition tolerance demonstration.
                  </Typography>
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>
        </Grid>
      </Grid>

      {/* Educational Concept Dialog */}
      <Dialog
        open={conceptDialog.open}
        onClose={() => setConceptDialog({ open: false, concept: null })}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Box display="flex" alignItems="center">
            <SchoolIcon sx={{ mr: 1 }} />
            {concepts[conceptDialog.concept]?.title || 'Distributed Systems Concept'}
          </Box>
        </DialogTitle>
        <DialogContent>
          {conceptDialog.concept && concepts[conceptDialog.concept] && (
            <Box>
              <Typography variant="body1" paragraph>
                {concepts[conceptDialog.concept].description}
              </Typography>
              
              <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
                How it works:
              </Typography>
              <Stepper orientation="vertical">
                {concepts[conceptDialog.concept].steps.map((step, index) => (
                  <Step key={index} active={true}>
                    <StepLabel>
                      <Typography variant="body2">{step}</Typography>
                    </StepLabel>
                  </Step>
                ))}
              </Stepper>
              
              <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
                Key Benefits:
              </Typography>
              <Box component="ul" sx={{ pl: 2 }}>
                {concepts[conceptDialog.concept].benefits.map((benefit, index) => (
                  <li key={index}>
                    <Typography variant="body2">{benefit}</Typography>
                  </li>
                ))}
              </Box>

              <Alert severity="info" sx={{ mt: 2 }}>
                <Typography variant="body2">
                  <strong>💡 Try it yourself:</strong> Use the demo scenarios above to see these concepts in action!
                </Typography>
              </Alert>
            </Box>
          )}
          
          {conceptDialog.concept === 'overview' && (
            <Box>
              <Typography variant="h6" gutterBottom>
                🎓 Distributed Systems Educational Dashboard
              </Typography>
              <Typography variant="body1" paragraph>
                This dashboard demonstrates key distributed systems concepts through interactive visualizations and automated demos.
              </Typography>
              
              <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                Featured Concepts:
              </Typography>
              <Grid container spacing={2}>
                {Object.entries(concepts).map(([key, concept]) => (
                  <Grid item xs={12} sm={6} key={key}>
                    <Card variant="outlined" sx={{ height: '100%' }}>
                      <CardContent>
                        <Typography variant="subtitle2" gutterBottom>
                          {concept.title}
                        </Typography>
                        <Typography variant="body2" color="textSecondary">
                          {concept.description}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Box>
          )}

          {conceptDialog.concept === 'topology' && (
            <Box>
              <Typography variant="h6" gutterBottom>
                🌐 Network Topology Visualization
              </Typography>
              <Typography variant="body1" paragraph>
                The network topology shows the real-time status of all servers in the distributed system cluster.
              </Typography>
              
              <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                Visual Elements:
              </Typography>
              <Box component="ul" sx={{ pl: 2 }}>
                <li><Typography variant="body2"><strong>👑 Gold border:</strong> Current leader node</Typography></li>
                <li><Typography variant="body2"><strong>🖥️ Blue nodes:</strong> Online follower nodes</Typography></li>
                <li><Typography variant="body2"><strong>🖥️ Red nodes:</strong> Offline/failed nodes</Typography></li>
                <li><Typography variant="body2"><strong>Green lines:</strong> Active connections</Typography></li>
                <li><Typography variant="body2"><strong>Animated lines:</strong> Data transfer in progress</Typography></li>
              </Box>
            </Box>
          )}

          {conceptDialog.concept === 'vector_clocks' && (
            <Box>
              <Typography variant="h6" gutterBottom>
                ⏰ Vector Clocks
              </Typography>
              <Typography variant="body1" paragraph>
                Vector clocks are used to establish causal relationships between events in a distributed system without requiring synchronized physical clocks.
              </Typography>
              
              <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                How Vector Clocks Work:
              </Typography>
              <Box component="ul" sx={{ pl: 2 }}>
                <li><Typography variant="body2">Each node maintains a vector with one entry per node</Typography></li>
                <li><Typography variant="body2">When an event occurs, the node increments its own counter</Typography></li>
                <li><Typography variant="body2">When sending a message, the node includes its vector clock</Typography></li>
                <li><Typography variant="body2">When receiving a message, the node updates its vector clock</Typography></li>
              </Box>

              <Alert severity="info" sx={{ mt: 2 }}>
                <Typography variant="body2">
                  <strong>Current Vector Clock:</strong> [{systemStatus.vectorClock?.join(', ') || '0, 0, 0'}]
                  <br />This represents the logical time for servers 1, 2, and 3 respectively.
                </Typography>
              </Alert>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConceptDialog({ open: false, concept: null })}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default DistributedSystemsDashboard;