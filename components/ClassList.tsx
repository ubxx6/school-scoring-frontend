'use client';

import React, { useState } from 'react';
import { ClassInfo } from '../types';
import { formatDateTime, formatScore } from '../utils/helpers';

interface ClassListProps {
  classes: ClassInfo[];
  onViewHistory: (classId: string) => void;
  onAdjustScore: (classId: string) => void;
}

const ClassList: React.FC<ClassListProps> = ({ classes, onViewHistory, onAdjustScore }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // 计算总页数
  const totalPages = Math.ceil(classes.length / itemsPerPage);

  // 获取当前页显示的班级数据
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentClasses = classes.slice(indexOfFirstItem, indexOfLastItem);

  // 处理页码变更
  const handlePageChange = (pageNumber: number) => {
    setCurrentPage(pageNumber);
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden h-full flex flex-col">
      {/* 响应式表格容器，在小屏幕上添加水平滚动 */}
      <div className="overflow-x-auto flex-grow">
        <table className="min-w-full divide-y divide-gray-200 w-full">
          <thead className="bg-gray-50">
            <tr>
              {/* 响应式列宽：在不同屏幕尺寸下调整列宽 */}
              <th scope="col" className="px-6 sm:px-12 py-6 sm:py-8 text-left text-base sm:text-lg font-medium text-gray-500 uppercase tracking-wider w-1/4">
                全校排名
              </th>
              <th scope="col" className="px-6 sm:px-12 py-6 sm:py-8 text-left text-base sm:text-lg font-medium text-gray-500 uppercase tracking-wider w-1/4">
                班级
              </th>
              <th scope="col" className="px-6 sm:px-12 py-6 sm:py-8 text-left text-base sm:text-lg font-medium text-gray-500 uppercase tracking-wider w-1/6">
                总积分
              </th>
              <th scope="col" className="px-6 sm:px-12 py-6 sm:py-8 text-left text-base sm:text-lg font-medium text-gray-500 uppercase tracking-wider w-1/6">
                最后更新
              </th>
              <th scope="col" className="px-6 sm:px-12 py-6 sm:py-8 text-right text-base sm:text-lg font-medium text-gray-500 uppercase tracking-wider w-1/6">
                操作
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {currentClasses.map((cls) => (
              <tr key={cls.id} className="hover:bg-gray-50 h-auto">
                <td className="px-6 sm:px-12 py-6 sm:py-8 whitespace-nowrap">
                  <span className={`px-4 sm:px-6 py-4 inline-flex items-center justify-center text-base sm:text-xl leading-6 font-bold rounded-lg min-w-[100px] sm:min-w-[120px] text-center ${cls.ranking === 1 ? 'bg-yellow-500 text-white' : cls.ranking === 2 ? 'bg-gray-400 text-white' : cls.ranking === 3 ? 'bg-yellow-800 text-white' : 'bg-blue-500 text-white'}`}>
                    第 {cls.ranking} 名
                  </span>
                </td>
                <td className="px-6 sm:px-12 py-6 sm:py-8 whitespace-nowrap">
                  <div className="text-base sm:text-xl font-bold text-gray-900">{cls.name}</div>
                </td>
                <td className="px-6 sm:px-12 py-6 sm:py-8 whitespace-nowrap">
                  <div className="text-base sm:text-xl font-bold text-gray-900">{formatScore(cls.totalScore)}</div>
                </td>
                <td className="px-6 sm:px-12 py-6 sm:py-8 whitespace-nowrap text-base sm:text-lg text-gray-500">
                  {formatDateTime(cls.lastUpdated)}
                </td>
                <td className="px-6 sm:px-12 py-6 sm:py-8 whitespace-nowrap text-right text-base sm:text-lg font-medium">
                  <button
                    onClick={() => onViewHistory(cls.id)}
                    className="text-indigo-600 hover:text-indigo-900 mr-4 sm:mr-6 px-3 py-2 rounded-md hover:bg-indigo-50"
                  >
                    历史记录
                  </button>
                  <button
                    onClick={() => onAdjustScore(cls.id)}
                    className="text-green-600 hover:text-green-900 px-3 py-2 rounded-md hover:bg-green-50"
                  >
                    调整积分
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 分页控件 */}
      {totalPages > 1 && (
        <div className="bg-white px-4 py-3 flex items-center justify-center sm:justify-between border-t border-gray-200 sm:px-6">
          {/* 在小屏幕上只显示分页导航，隐藏文本信息 */}
          <div className="hidden sm:block sm:flex-1">
            <p className="text-sm text-gray-700">
              显示第 <span className="font-medium">{indexOfFirstItem + 1}</span> 到 <span className="font-medium">{Math.min(indexOfLastItem, classes.length)}</span> 项，共 <span className="font-medium">{classes.length}</span> 项
            </p>
          </div>
          
          {/* 响应式分页导航 */}
          <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px mt-2 sm:mt-0" aria-label="Pagination">
            {/* 上一页按钮 */}
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className={`relative inline-flex items-center px-2 sm:px-3 py-2 rounded-l-md border border-gray-300 bg-white text-xs sm:text-sm font-medium text-gray-500 hover:bg-gray-50 ${currentPage === 1 ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
            >
              <span className="sr-only">上一页</span>
              <svg className="h-4 w-4 sm:h-5 sm:w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            </button>

            {/* 页码按钮 - 在小屏幕上使用更小的内边距 */}
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNumber) => (
              <button
                key={pageNumber}
                onClick={() => handlePageChange(pageNumber)}
                className={`relative inline-flex items-center px-3 sm:px-4 py-2 border ${currentPage === pageNumber ? 'border-indigo-500 bg-indigo-50 text-xs sm:text-sm font-medium text-indigo-600' : 'border-gray-300 bg-white text-xs sm:text-sm font-medium text-gray-700 hover:bg-gray-50'}`}
              >
                {pageNumber}
              </button>
            ))}

            {/* 下一页按钮 */}
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className={`relative inline-flex items-center px-2 sm:px-3 py-2 rounded-r-md border border-gray-300 bg-white text-xs sm:text-sm font-medium text-gray-500 hover:bg-gray-50 ${currentPage === totalPages ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
            >
              <span className="sr-only">下一页</span>
              <svg className="h-4 w-4 sm:h-5 sm:w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
            </button>
          </nav>
        </div>
      )}
    </div>
  );
};

export default ClassList;
