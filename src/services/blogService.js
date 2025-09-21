import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://production-api-v4.eba-defumizg.ap-south-1.elasticbeanstalk.com/api';

// Create axios instance with default config
const blogAPI = axios.create({
  baseURL: `${API_BASE_URL}/blogs`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests if available
blogAPI.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Blog Service Functions
export const blogService = {
  // Get all blogs
  async getAllBlogs() {
    try {
      console.log('🔍 BlogService: Fetching blogs from API:', `${API_BASE_URL}/blogs`);
      const response = await blogAPI.get('/');
      console.log('✅ BlogService: Successfully fetched blogs from API:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ BlogService: Error fetching blogs from API:', error);
      console.log('🔄 BlogService: Falling back to localStorage');
      // Fallback to localStorage if API fails
      const localBlogs = localStorage.getItem('blogs');
      const parsedBlogs = localBlogs ? JSON.parse(localBlogs) : [];
      console.log('📦 BlogService: Retrieved from localStorage:', parsedBlogs);
      return parsedBlogs;
    }
  },

  // Get single blog by ID (public)
  getBlogById: async (id) => {
    try {
      const response = await blogAPI.get(`/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Get all blogs for admin (including drafts)
  getAdminBlogs: async () => {
    try {
      const response = await blogAPI.get('/admin/all');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Create new blog
  async createBlog(blogData) {
    try {
      console.log('📝 BlogService: Creating blog via API:', blogData);
      const response = await blogAPI.post('/', blogData);
      console.log('✅ BlogService: Blog created successfully:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ BlogService: Error creating blog via API:', error);
      console.log('🔄 BlogService: Falling back to localStorage for create');
      
      // Fallback to localStorage
      const existingBlogs = JSON.parse(localStorage.getItem('blogs') || '[]');
      const newBlog = {
        ...blogData,
        id: Date.now(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      existingBlogs.push(newBlog);
      localStorage.setItem('blogs', JSON.stringify(existingBlogs));
      console.log('💾 BlogService: Blog saved to localStorage:', newBlog);
      return newBlog;
    }
  },

  // Update blog (admin only)
  updateBlog: async (id, blogData) => {
    try {
      console.log('✏️ BlogService: Updating blog via API:', { id, blogData });
      const response = await blogAPI.put(`/${id}`, blogData);
      console.log('✅ BlogService: Blog updated successfully:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ BlogService: Error updating blog via API:', error);
      console.log('🔄 BlogService: Falling back to localStorage for update');
      
      // Fallback to localStorage
      const existingBlogs = JSON.parse(localStorage.getItem('blogs') || '[]');
      const blogIndex = existingBlogs.findIndex(blog => blog.id == id);
      if (blogIndex !== -1) {
        existingBlogs[blogIndex] = {
          ...existingBlogs[blogIndex],
          ...blogData,
          updated_at: new Date().toISOString()
        };
        localStorage.setItem('blogs', JSON.stringify(existingBlogs));
        console.log('💾 BlogService: Blog updated in localStorage:', existingBlogs[blogIndex]);
        return existingBlogs[blogIndex];
      }
      throw new Error('Blog not found');
    }
  },

  // Delete blog (admin only)
  deleteBlog: async (id) => {
    try {
      const response = await blogAPI.delete(`/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Update blog status (admin only)
  updateBlogStatus: async (id, status) => {
    try {
      const response = await blogAPI.patch(`/${id}/status`, { status });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Search blogs
  searchBlogs: async (query, options = {}) => {
    try {
      const { category, limit } = options;
      let url = `/search/${encodeURIComponent(query)}`;
      
      const params = new URLSearchParams();
      if (category) params.append('category', category);
      if (limit) params.append('limit', limit);
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }
      
      const response = await blogAPI.get(url);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Get blogs by category
  getBlogsByCategory: async (category) => {
    try {
      const response = await blogAPI.get(`/?category=${category}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }
};

// Local Storage Service (fallback for development)
export const localBlogService = {
  // Get all blogs from localStorage
  getAllBlogs: () => {
    try {
      const blogs = localStorage.getItem('blogs');
      return blogs ? JSON.parse(blogs) : [];
    } catch (error) {
      console.error('Error reading blogs from localStorage:', error);
      return [];
    }
  },

  // Get single blog by ID from localStorage
  getBlogById: (id) => {
    try {
      const blogs = localBlogService.getAllBlogs();
      return blogs.find(blog => blog.id === parseInt(id));
    } catch (error) {
      console.error('Error finding blog in localStorage:', error);
      return null;
    }
  },

  // Save blog to localStorage
  saveBlog: (blogData) => {
    try {
      const blogs = localBlogService.getAllBlogs();
      const newBlog = {
        ...blogData,
        id: blogData.id || Date.now(),
        createdAt: blogData.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      const existingIndex = blogs.findIndex(blog => blog.id === newBlog.id);
      if (existingIndex >= 0) {
        blogs[existingIndex] = newBlog;
      } else {
        blogs.push(newBlog);
      }
      
      localStorage.setItem('blogs', JSON.stringify(blogs));
      return newBlog;
    } catch (error) {
      console.error('Error saving blog to localStorage:', error);
      throw error;
    }
  },

  // Delete blog from localStorage
  deleteBlog: (id) => {
    try {
      const blogs = localBlogService.getAllBlogs();
      const filteredBlogs = blogs.filter(blog => blog.id !== parseInt(id));
      localStorage.setItem('blogs', JSON.stringify(filteredBlogs));
      return true;
    } catch (error) {
      console.error('Error deleting blog from localStorage:', error);
      throw error;
    }
  },

  // Search blogs in localStorage
  searchBlogs: (query) => {
    try {
      const blogs = localBlogService.getAllBlogs();
      const searchTerm = query.toLowerCase();
      
      return blogs.filter(blog => 
        blog.title?.toLowerCase().includes(searchTerm) ||
        blog.description?.toLowerCase().includes(searchTerm) ||
        blog.category?.toLowerCase().includes(searchTerm) ||
        blog.introText?.toLowerCase().includes(searchTerm)
      );
    } catch (error) {
      console.error('Error searching blogs in localStorage:', error);
      return [];
    }
  }
};

// Unified service that tries API first, falls back to localStorage
export const unifiedBlogService = {
  getAllBlogs: async () => {
    try {
      // Try API first
      return await blogService.getAllBlogs();
    } catch (error) {
      console.warn('API unavailable, using localStorage:', error);
      // Fallback to localStorage
      return {
        success: true,
        data: localBlogService.getAllBlogs()
      };
    }
  },

  getBlogById: async (id) => {
    try {
      // Try API first
      return await blogService.getBlogById(id);
    } catch (error) {
      console.warn('API unavailable, using localStorage:', error);
      // Fallback to localStorage
      const blog = localBlogService.getBlogById(id);
      return {
        success: !!blog,
        data: blog
      };
    }
  },

  createBlog: async (blogData) => {
    try {
      // Try API first
      return await blogService.createBlog(blogData);
    } catch (error) {
      console.warn('API unavailable, using localStorage:', error);
      // Fallback to localStorage
      const blog = localBlogService.saveBlog(blogData);
      return {
        success: true,
        data: blog,
        message: 'Blog saved locally'
      };
    }
  },

  updateBlog: async (id, blogData) => {
    try {
      // Try API first
      return await blogService.updateBlog(id, blogData);
    } catch (error) {
      console.warn('API unavailable, using localStorage:', error);
      // Fallback to localStorage
      const blog = localBlogService.saveBlog({ ...blogData, id });
      return {
        success: true,
        data: blog,
        message: 'Blog updated locally'
      };
    }
  },

  deleteBlog: async (id) => {
    try {
      // Try API first
      return await blogService.deleteBlog(id);
    } catch (error) {
      console.warn('API unavailable, using localStorage:', error);
      // Fallback to localStorage
      localBlogService.deleteBlog(id);
      return {
        success: true,
        message: 'Blog deleted locally'
      };
    }
  },

  toggleFeaturedBlog: async (id) => {
    try {
      // Try API first
      const response = await blogAPI.patch(`/${id}/featured`);
      return response.data;
    } catch (error) {
      console.warn('API unavailable, using localStorage:', error);
      // Fallback to localStorage
      const blogs = localBlogService.getAllBlogs();
      const blog = blogs.find(b => b.id === parseInt(id));
      if (blog) {
        blog.is_featured = !blog.is_featured;
        localBlogService.saveBlog(blog);
        return {
          success: true,
          message: `Blog ${blog.is_featured ? 'set as' : 'removed from'} featured`
        };
      }
      return { success: false, message: 'Blog not found' };
    }
  },

  setAllBlogsFeatured: async () => {
    try {
      // Try API first
      const response = await blogAPI.patch('/featured/all');
      return response.data;
    } catch (error) {
      console.warn('API unavailable, using localStorage:', error);
      // Fallback to localStorage
      const blogs = localBlogService.getAllBlogs();
      blogs.forEach(blog => {
        blog.is_featured = true;
        localBlogService.saveBlog(blog);
      });
      return {
        success: true,
        message: 'All blogs set as featured'
      };
    }
  },

  clearAllFeatured: async () => {
    try {
      // Try API first
      const response = await blogAPI.patch('/featured/clear');
      return response.data;
    } catch (error) {
      console.warn('API unavailable, using localStorage:', error);
      // Fallback to localStorage
      const blogs = localBlogService.getAllBlogs();
      blogs.forEach(blog => {
        blog.is_featured = false;
        localBlogService.saveBlog(blog);
      });
      return {
        success: true,
        message: 'All featured statuses cleared'
      };
    }
  }
};

export default unifiedBlogService;
