// 注意：supabase客户端已在HTML文件的<head>中初始化
// 此文件使用全局的supabase对象

/**
 * 获取所有书评，按创建时间倒序排列
 * @returns {Promise<Array>} 书评数组
 */
async function getReviews() {
    try {
        // 检查window.supabase是否存在
        if (!window.supabase) {
            console.error('Supabase客户端未初始化');
            return [];
        }
        
        const { data, error } = await window.supabase
            .from('reviews')
            .select('*')
            .order('created_at', { ascending: false });
        
        if (error) {
            console.error('获取书评列表失败:', error);
            
            // 特殊处理表不存在的错误
            if (error.code === 'PGRST205') {
                console.error('错误原因: 数据库中不存在reviews表。请刷新页面尝试自动创建或访问init-data.html初始化数据库');
            }
            
            return [];
        }
        
        return data;
    } catch (error) {
        console.error('获取书评列表时发生异常:', error);
        return [];
    }
}

/**
 * 添加新书评
 * @param {string} bookName 书名
 * @param {string} author 作者
 * @param {string} content 内容
 * @param {string} category 分类
 * @returns {Promise<boolean>} 是否添加成功
 */
async function addReview(bookName, author, content, category = '其他') {
    try {
        // 检查window.supabase是否存在
        if (!window.supabase) {
            console.error('Supabase客户端未初始化');
            return false;
        }
        
        const { data, error } = await window.supabase
            .from('reviews')
            .insert([{
                book_name: bookName,
                author: author,
                content: content,
                category: category,
                created_at: new Date().toISOString()
            }])
            .select();
        
        if (error) {
            console.error('添加书评失败:', error);
            
            // 特殊处理表不存在的错误
            if (error.code === 'PGRST205') {
                console.error('错误原因: 数据库中不存在reviews表。请先运行init-data.html初始化数据库');
                alert('数据库表不存在！请先访问init-data.html页面初始化数据库');
            }
            
            return false;
        }
        
        return data && data.length > 0;
    } catch (error) {
        console.error('添加书评时发生异常:', error);
        return false;
    }
}

/**
 * 根据ID获取书评详情
 * @param {string} id 书评ID
 * @returns {Promise<Object|null>} 书评对象或null
 */
async function getReviewById(id) {
    try {
        // 检查window.supabase是否存在
        if (!window.supabase) {
            console.error('Supabase客户端未初始化');
            return null;
        }
        
        const { data, error } = await window.supabase
            .from('reviews')
            .select('*')
            .eq('id', id)
            .single();
        
        if (error) {
            console.error('获取书评详情失败:', error);
            
            // 特殊处理表不存在的错误
            if (error.code === 'PGRST205') {
                console.error('错误原因: 数据库中不存在reviews表。请先运行init-data.html初始化数据库');
            }
            
            return null;
        }
        
        return data;
    } catch (error) {
        console.error('获取书评详情时发生异常:', error);
        return null;
    }
}

/**
 * 删除书评
 * @param {string} id 书评ID
 * @returns {Promise<boolean>} 是否删除成功
 */
async function deleteReview(id) {
    try {
        // 检查window.supabase是否存在
        if (!window.supabase) {
            console.error('Supabase客户端未初始化');
            return false;
        }
        
        const { error } = await window.supabase
            .from('reviews')
            .delete()
            .eq('id', id);
        
        if (error) {
            console.error('删除书评失败:', error);
            
            // 特殊处理表不存在的错误
            if (error.code === 'PGRST205') {
                console.error('错误原因: 数据库中不存在reviews表。请先运行init-data.html初始化数据库');
            }
            
            return false;
        }
        
        return true;
    } catch (error) {
        console.error('删除书评时发生异常:', error);
        return false;
    }
}

/**
 * 搜索书评
 * @param {string} keyword 搜索关键词
 * @param {string} category 分类过滤
 * @returns {Promise<Array>} 匹配的书评数组
 */
async function searchReviews(keyword = '', category = '') {
    try {
        // 检查window.supabase是否存在
        if (!window.supabase) {
            console.error('Supabase客户端未初始化');
            return [];
        }
        
        let query = window.supabase
            .from('reviews')
            .select('*')
            .order('created_at', { ascending: false });
        
        // 添加分类过滤
        if (category && category !== '全部') {
            query = query.eq('category', category);
        }
        
        // 添加关键词搜索
        if (keyword) {
            query = query.or(
                `book_name.ilike.%${keyword}%,author.ilike.%${keyword}%,content.ilike.%${keyword}%`
            );
        }
        
        const { data, error } = await query;
        
        if (error) {
            console.error('搜索书评失败:', error);
            return [];
        }
        
        return data;
    } catch (error) {
        console.error('搜索书评时发生异常:', error);
        return [];
    }
}

// 导出函数供外部使用
window.getReviews = getReviews;
window.addReview = addReview;
window.getReviewById = getReviewById;
window.deleteReview = deleteReview;
window.searchReviews = searchReviews;