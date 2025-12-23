'use client';

import React from 'react';
import { FilterOptions } from '../types';

interface SearchFilterProps {
  filters: FilterOptions;
  onFilterChange: (filters: FilterOptions) => void;
  grades: string[]; // 保留参数以保持兼容性，但不再使用
}

const SearchFilter: React.FC<SearchFilterProps> = ({ filters, onFilterChange }) => {
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFilterChange({ ...filters, search: e.target.value });
  };

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const [sortBy, sortOrder] = e.target.value.split('-');
    onFilterChange({ 
      ...filters, 
      sortBy: sortBy as 'score' | 'name' | 'ranking', 
      sortOrder: sortOrder as 'asc' | 'desc'
    });
  };

  const handleReset = () => {
    onFilterChange({});
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-4 mb-6">
      <div className="flex flex-col md:flex-row space-y-3 md:space-y-0 md:space-x-4">
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-1">搜索班级</label>
          <input
            type="text"
            placeholder="输入班级名称..."
            value={filters.search || ''}
            onChange={handleSearchChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <div className="w-full md:w-48">
          <label className="block text-sm font-medium text-gray-700 mb-1">排序方式</label>
          <select
            value={`${filters.sortBy || 'score'}-${filters.sortOrder || 'desc'}`}
            onChange={handleSortChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="score-desc">按积分从高到低</option>
            <option value="score-asc">按积分从低到高</option>
            <option value="name-asc">按班级名称</option>
          </select>
        </div>
        <div className="flex items-end">
          <button
            onClick={handleReset}
            className="px-3 py-2 bg-gray-100 text-gray-700 rounded-md text-sm hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-transparent"
          >
            重置筛选
          </button>
        </div>
      </div>
    </div>
  );
};

export default SearchFilter;
