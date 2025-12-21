import * as React from 'react';
import { styled, alpha } from '@mui/material/styles';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import InputBase from '@mui/material/InputBase';
import Badge from '@mui/material/Badge';
import MenuItem from '@mui/material/MenuItem';
import Menu from '@mui/material/Menu';
import SearchIcon from '@mui/icons-material/Search';
import AccountCircle from '@mui/icons-material/AccountCircle';
import MailIcon from '@mui/icons-material/Mail';
import NotificationsIcon from '@mui/icons-material/Notifications';
import MoreIcon from '@mui/icons-material/MoreVert';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import DashboardIcon from '@mui/icons-material/Dashboard';
import MapIcon from '@mui/icons-material/Map';
import AssessmentIcon from '@mui/icons-material/Assessment';
import SettingsIcon from '@mui/icons-material/Settings';
import MenuIcon from '@mui/icons-material/Menu';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import Divider from '@mui/material/Divider';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Drawer from '@mui/material/Drawer';

const GlassAppBar = styled(AppBar)(({ theme }) => ({
  background: `linear-gradient(
    135deg,
    rgba(16, 20, 31, 0.95) 0%,
    rgba(25, 33, 52, 0.92) 100%
  )`,
  backdropFilter: 'blur(20px) saturate(180%)',
  WebkitBackdropFilter: 'blur(20px) saturate(180%)',
  borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
  boxShadow: '0 4px 24px -1px rgba(0, 0, 0, 0.2), inset 0 1px 0 0 rgba(255, 255, 255, 0.05)',
  color: theme.palette.common.white,
}));

const SearchContainer = styled('div')(({ theme }) => ({
  position: 'relative',
  borderRadius: '12px',
  backgroundColor: alpha(theme.palette.common.white, 0.04),
  border: '1px solid rgba(255, 255, 255, 0.08)',
  '&:hover': {
    backgroundColor: alpha(theme.palette.common.white, 0.08),
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
  width: '100%',
  maxWidth: '400px',
  [theme.breakpoints.up('sm')]: {
    width: '300px',
  },
  [theme.breakpoints.up('md')]: {
    width: '360px',
  },
}));

const SearchIconWrapper = styled('div')(({ theme }) => ({
  padding: theme.spacing(0, 2),
  height: '100%',
  position: 'absolute',
  pointerEvents: 'none',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: theme.palette.grey[400],
}));

const StyledInputBase = styled(InputBase)(({ theme }) => ({
  color: 'inherit',
  width: '100%',
  '& .MuiInputBase-input': {
    padding: theme.spacing(1.5, 1, 1.5, 0),
    paddingLeft: `calc(1em + ${theme.spacing(4)})`,
    transition: theme.transitions.create('width'),
    width: '100%',
    fontSize: '0.875rem',
  },
  '& .MuiInputBase-input::placeholder': {
    color: theme.palette.grey[500],
    opacity: 1,
  },
}));

const NavButton = styled(Button)(({ theme, active }) => ({
  textTransform: 'none',
  fontWeight: 500,
  fontSize: '0.875rem',
  color: active ? '#fff' : theme.palette.grey[300],
  backgroundColor: active ? alpha(theme.palette.primary.main, 0.15) : 'transparent',
  borderRadius: '8px',
  padding: theme.spacing(0.75, 1.5),
  margin: theme.spacing(0, 0.5),
  position: 'relative',
  overflow: 'hidden',
  border: '1px solid',
  borderColor: active ? alpha(theme.palette.primary.main, 0.3) : 'transparent',
  '&:hover': {
    backgroundColor: active 
      ? alpha(theme.palette.primary.main, 0.25)
      : alpha(theme.palette.common.white, 0.05),
    borderColor: active 
      ? alpha(theme.palette.primary.main, 0.4)
      : 'rgba(255, 255, 255, 0.1)',
  },
  '& .MuiButton-startIcon': {
    marginRight: theme.spacing(1),
    color: active ? theme.palette.primary.light : theme.palette.grey[400],
  },
}));

const NotificationBadge = styled(Badge)(({ theme }) => ({
  '& .MuiBadge-badge': {
    backgroundColor: '#10b981',
    color: 'white',
    boxShadow: `0 0 0 2px ${theme.palette.background.paper}`,
    fontSize: '0.65rem',
    fontWeight: 600,
    minWidth: '18px',
    height: '18px',
  },
}));

const DrawerHeader = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  padding: theme.spacing(0, 1),
  ...theme.mixins.toolbar,
  justifyContent: 'space-between',
  borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
}));

export default function DashboardNavbar() {
  const [anchorEl, setAnchorEl] = React.useState(null);
  const [mobileMoreAnchorEl, setMobileMoreAnchorEl] = React.useState(null);
  const [userData, setUserData] = React.useState(null);
  const [activeNav, setActiveNav] = React.useState('overview');
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const navigate = useNavigate();

  const isMenuOpen = Boolean(anchorEl);
  const isMobileMenuOpen = Boolean(mobileMoreAnchorEl);

  React.useEffect(() => {
    try {
      const storedUserData = sessionStorage.getItem('userData');
      if (storedUserData) {
        setUserData(JSON.parse(storedUserData));
      }
    } catch (error) {
      console.error('Failed to access session storage:', error);
    }
  }, []);

  const handleProfileMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMobileMenuClose = () => {
    setMobileMoreAnchorEl(null);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    handleMobileMenuClose();
  };

  const handleMobileMenuOpen = (event) => {
    setMobileMoreAnchorEl(event.currentTarget);
  };

  const handleLogout = () => {
    try {
      sessionStorage.clear();
      setUserData(null);
      handleMenuClose();
      navigate('/login');
    } catch (error) {
      console.error('Failed to clear session storage:', error);
    }
  };

  const handleNavClick = (navItem) => {
    setActiveNav(navItem);
    if (navItem === 'reports') {
      navigate('/rawmaterial');
    }
  };

  const menuId = 'primary-search-account-menu';
  const renderMenu = (
    <Menu
      anchorEl={anchorEl}
      anchorOrigin={{
        vertical: 'bottom',
        horizontal: 'right',
      }}
      id={menuId}
      keepMounted
      transformOrigin={{
        vertical: 'top',
        horizontal: 'right',
      }}
      open={isMenuOpen}
      onClose={handleMenuClose}
      PaperProps={{
        elevation: 4,
        sx: {
          overflow: 'visible',
          filter: 'drop-shadow(0px 8px 24px rgba(0,0,0,0.4))',
          mt: 1.5,
          background: 'linear-gradient(135deg, rgba(16, 20, 31, 0.98) 0%, rgba(25, 33, 52, 0.98) 100%)',
          backdropFilter: 'blur(20px)',
          borderRadius: '12px',
          minWidth: 220,
          color: '#e2e8f0',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          '& .MuiAvatar-root': {
            width: 32,
            height: 32,
            ml: -0.5,
            mr: 1,
          },
          '&:before': {
            content: '""',
            display: 'block',
            position: 'absolute',
            top: 0,
            right: 14,
            width: 10,
            height: 10,
            background: 'inherit',
            transform: 'translateY(-50%) rotate(45deg)',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            borderLeft: '1px solid rgba(255, 255, 255, 0.08)',
            zIndex: 0,
          },
        },
      }}
    >
      <MenuItem onClick={handleMenuClose} sx={{ py: 1.5 }}>
        <Avatar src={userData?.avatar} sx={{ mr: 2 }} />
        <Box>
          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
            {userData?.name || 'User Name'}
          </Typography>
          <Typography variant="caption" sx={{ color: 'grey.500' }}>
            {userData?.email || 'user@example.com'}
          </Typography>
        </Box>
      </MenuItem>
      <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.08)', my: 1 }} />
      <MenuItem onClick={handleMenuClose} sx={{ py: 1.2 }}>
        <AccountCircle sx={{ mr: 2, fontSize: 20, color: 'grey.400' }} />
        Profile
      </MenuItem>
      <MenuItem onClick={handleMenuClose} sx={{ py: 1.2 }}>
        <DashboardIcon sx={{ mr: 2, fontSize: 20, color: 'grey.400' }} />
        Dashboard
      </MenuItem>
      <MenuItem onClick={handleMenuClose} sx={{ py: 1.2 }}>
        <SettingsIcon sx={{ mr: 2, fontSize: 20, color: 'grey.400' }} />
        Settings
      </MenuItem>
      <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.08)', my: 1 }} />
      <MenuItem onClick={handleLogout} sx={{ py: 1.2, color: '#ef4444' }}>
        <Typography variant="body2" sx={{ fontWeight: 500 }}>
          Sign Out
        </Typography>
      </MenuItem>
    </Menu>
  );

  const renderMobileMenu = (
    <Menu
      anchorEl={mobileMoreAnchorEl}
      anchorOrigin={{
        vertical: 'top',
        horizontal: 'right',
      }}
      id={mobileMenuId}
      keepMounted
      transformOrigin={{
        vertical: 'top',
        horizontal: 'right',
      }}
      open={isMobileMenuOpen}
      onClose={handleMobileMenuClose}
      PaperProps={{
        sx: {
          borderRadius: '12px',
          background: 'linear-gradient(135deg, rgba(16, 20, 31, 0.98) 0%, rgba(25, 33, 52, 0.98) 100%)',
          backdropFilter: 'blur(20px)',
          overflow: 'hidden',
          color: '#e2e8f0',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          width: 280,
        },
      }}
    >
      <Box sx={{ p: 2, borderBottom: '1px solid rgba(255, 255, 255, 0.08)' }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.400', mb: 1 }}>
          Quick Actions
        </Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 1 }}>
          <Button
            size="small"
            startIcon={<DashboardIcon />}
            sx={{
              justifyContent: 'flex-start',
              color: 'grey.300',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '6px',
              py: 0.75,
            }}
          >
            Overview
          </Button>
          <Button
            size="small"
            startIcon={<MapIcon />}
            sx={{
              justifyContent: 'flex-start',
              color: 'grey.300',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '6px',
              py: 0.75,
            }}
          >
            Map
          </Button>
          <Button
            size="small"
            startIcon={<AssessmentIcon />}
            sx={{
              justifyContent: 'flex-start',
              color: 'grey.300',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '6px',
              py: 0.75,
            }}
          >
            Reports
          </Button>
          <Button
            size="small"
            startIcon={<SettingsIcon />}
            sx={{
              justifyContent: 'flex-start',
              color: 'grey.300',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '6px',
              py: 0.75,
            }}
          >
            Settings
          </Button>
        </Box>
      </Box>
      <MenuItem>
        <IconButton size="large" color="inherit" sx={{ mr: 1 }}>
          <NotificationBadge badgeContent={4} color="error">
            <MailIcon sx={{ color: 'grey.300' }} />
          </NotificationBadge>
        </IconButton>
        <Typography>Messages</Typography>
      </MenuItem>
      <MenuItem>
        <IconButton size="large" color="inherit" sx={{ mr: 1 }}>
          <NotificationBadge badgeContent={17} color="error">
            <NotificationsIcon sx={{ color: 'grey.300' }} />
          </NotificationBadge>
        </IconButton>
        <Typography>Notifications</Typography>
      </MenuItem>
      <MenuItem onClick={handleProfileMenuOpen}>
        <Avatar src={userData?.avatar} sx={{ width: 32, height: 32, mr: 2 }} />
        <Box>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {userData?.name || 'User'}
          </Typography>
          <Typography variant="caption" sx={{ color: 'grey.500' }}>
            View Profile
          </Typography>
        </Box>
      </MenuItem>
    </Menu>
  );

  const drawer = (
    <Box sx={{ width: 280, height: '100%', bgcolor: 'background.default' }}>
      <DrawerHeader>
        <Typography variant="h6" sx={{ fontWeight: 700, color: 'grey.100' }}>
          MEMP Dashboard
        </Typography>
        <IconButton onClick={() => setDrawerOpen(false)} sx={{ color: 'grey.400' }}>
          <ChevronLeftIcon />
        </IconButton>
      </DrawerHeader>
      <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.08)' }} />
      <List sx={{ p: 2 }}>
        {['Overview', 'Map', 'Reports', 'Settings'].map((text) => (
          <ListItem 
            key={text}
            button 
            onClick={() => handleNavClick(text.toLowerCase())}
            sx={{
              borderRadius: '8px',
              mb: 0.5,
              backgroundColor: activeNav === text.toLowerCase() ? 'rgba(59, 130, 246, 0.15)' : 'transparent',
              '&:hover': {
                backgroundColor: activeNav === text.toLowerCase() ? 'rgba(59, 130, 246, 0.25)' : 'rgba(255, 255, 255, 0.05)',
              },
            }}
          >
            <ListItemIcon sx={{ color: activeNav === text.toLowerCase() ? '#60a5fa' : 'grey.400', minWidth: 40 }}>
              {text === 'Overview' && <DashboardIcon />}
              {text === 'Map' && <MapIcon />}
              {text === 'Reports' && <AssessmentIcon />}
              {text === 'Settings' && <SettingsIcon />}
            </ListItemIcon>
            <ListItemText 
              primary={text} 
              primaryTypographyProps={{
                fontSize: '0.875rem',
                fontWeight: activeNav === text.toLowerCase() ? 600 : 500,
                color: activeNav === text.toLowerCase() ? '#fff' : 'grey.300',
              }}
            />
          </ListItem>
        ))}
      </List>
    </Box>
  );

  return (
    <Box sx={{ flexGrow: 1 }}>
      <GlassAppBar position="static">
        <Toolbar sx={{ minHeight: '72px', px: { xs: 2, md: 3 } }}>
          {/* Mobile Menu Button */}
          <IconButton
            size="large"
            edge="start"
            color="inherit"
            aria-label="open drawer"
            onClick={() => setDrawerOpen(true)}
            sx={{ 
              mr: 2, 
              display: { sm: 'none' },
              '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.08)' }
            }}
          >
            <MenuIcon />
          </IconButton>

          {/* Logo/Brand */}
          <Box sx={{ display: 'flex', alignItems: 'center', mr: 3 }}>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mr: 1.5,
                  boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)',
                }}
              >
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 800,
                    color: '#fff',
                    letterSpacing: '-0.5px',
                  }}
                >
                  M
                </Typography>
              </Box>
            </motion.div>
            <Typography
              variant="h6"
              noWrap
              component="div"
              sx={{
                display: { xs: 'none', sm: 'block' },
                fontWeight: 700,
                background: 'linear-gradient(90deg, #fff 0%, #e2e8f0 100%)',
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                color: 'transparent',
              }}
            >
              MEMP Dashboard
            </Typography>
          </Box>

          {/* Desktop Navigation */}
          <Box sx={{ display: { xs: 'none', sm: 'flex' }, gap: 0.5, mr: 3 }}>
            <NavButton
              startIcon={<DashboardIcon />}
              active={activeNav === 'overview'}
              onClick={() => handleNavClick('overview')}
            >
              Overview
            </NavButton>
            <NavButton
              startIcon={<MapIcon />}
              active={activeNav === 'map'}
              onClick={() => handleNavClick('map')}
            >
              Map
            </NavButton>
            <NavButton
              startIcon={<AssessmentIcon />}
              active={activeNav === 'reports'}
              onClick={() => handleNavClick('reports')}
            >
              Reports
            </NavButton>
            <NavButton
              startIcon={<SettingsIcon />}
              active={activeNav === 'settings'}
              onClick={() => handleNavClick('settings')}
            >
              Settings
            </NavButton>
          </Box>

          {/* Search Bar */}
          <SearchContainer>
            <SearchIconWrapper>
              <SearchIcon fontSize="small" />
            </SearchIconWrapper>
            <StyledInputBase
              placeholder="Search projects, reports, or users…"
              inputProps={{ 'aria-label': 'search' }}
            />
          </SearchContainer>

          <Box sx={{ flexGrow: 1 }} />

          {/* Desktop Actions */}
          <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 1 }}>
            <IconButton
              size="medium"
              aria-label="show 4 new mails"
              color="inherit"
              sx={{
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.08)',
                },
              }}
            >
              <NotificationBadge badgeContent={4} color="error">
                <MailIcon sx={{ fontSize: 20 }} />
              </NotificationBadge>
            </IconButton>
            <IconButton
              size="medium"
              aria-label="show 17 new notifications"
              color="inherit"
              sx={{
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.08)',
                },
              }}
            >
              <NotificationBadge badgeContent={17} color="error">
                <NotificationsIcon sx={{ fontSize: 20 }} />
              </NotificationBadge>
            </IconButton>

            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button
                onClick={handleProfileMenuOpen}
                sx={{
                  textTransform: 'none',
                  borderRadius: '10px',
                  px: 2,
                  py: 0.75,
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  color: '#e2e8f0',
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    borderColor: 'rgba(255, 255, 255, 0.12)',
                  },
                }}
                startIcon={
                  <Avatar
                    alt={userData?.name || userData?.email?.split('@')[0] || 'User'}
                    src={userData?.avatar}
                    sx={{
                      width: 28,
                      height: 28,
                      border: '2px solid rgba(255, 255, 255, 0.1)',
                    }}
                  />
                }
              >
                <Box sx={{ textAlign: 'left' }}>
                  <Typography variant="body2" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
                    {userData?.name || userData?.email?.split('@')[0] || 'Guest User'}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'grey.400', fontSize: '0.7rem' }}>
                    {userData?.role || 'Administrator'}
                  </Typography>
                </Box>
              </Button>
            </motion.div>
          </Box>

          {/* Mobile Menu Button */}
          <Box sx={{ display: { xs: 'flex', md: 'none' } }}>
            <IconButton
              size="large"
              aria-label="show more"
              aria-controls={mobileMenuId}
              aria-haspopup="true"
              onClick={handleMobileMenuOpen}
              color="inherit"
              sx={{
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.08)',
                },
              }}
            >
              <MoreIcon />
            </IconButton>
          </Box>
        </Toolbar>
      </GlassAppBar>

      {/* Mobile Drawer */}
      <Drawer
        anchor="left"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        PaperProps={{
          sx: {
            backgroundColor: 'background.default',
            borderRight: '1px solid rgba(255, 255, 255, 0.08)',
            backdropFilter: 'blur(20px)',
          },
        }}
      >
        {drawer}
      </Drawer>

      {renderMobileMenu}
      {renderMenu}
    </Box>
  );
}

const mobileMenuId = 'primary-search-account-menu-mobile';