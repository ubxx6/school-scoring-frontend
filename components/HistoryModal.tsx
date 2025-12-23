'use client';

import React, { useState } from 'react';
import { ScoreRecord } from '../types';
import { formatDateTime, formatScore } from '../utils/helpers';

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  className: string;
  records: ScoreRecord[];
}

const HistoryModal: React.FC<HistoryModalProps> = ({ isOpen, onClose, className, records }) => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  if (!isOpen) return null;

  // 过滤记录
  const filteredRecords = records.filter((record) => {
    const matchesSearch = !searchTerm || record.reason.includes(searchTerm);
    
    let matchesDate = true;
    if (startDate) {
      const recordDate = new Date(record.time);
      const start = new Date(startDate);
      matchesDate = recordDate >= start;
    }
    
    if (matchesDate && endDate) {
      const recordDate = new Date(record.time);
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999); // 设置为当天结束时间
      matchesDate = recordDate <= end;
    }
    
    return matchesSearch && matchesDate;
  });

  // 计算总积分变化
  const totalChange = filteredRecords.reduce((acc, record) => {
    return record.type === 'add' ? acc + record.score : acc - record.score;
  }, 0);

  return (
    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50 overflow-auto">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-7xl max-h-[95vh] my-4 mx-2 flex flex-col overflow-hidden" style={{minHeight: '500px'}}>
        <div className="bg-blue-600 px-6 py-4 flex justify-between items-center">
          <h3 className="text-xl sm:text-2xl font-bold text-white">
            {className} 积分历史记录
          </h3>
          <button
            onClick={onClose}
            className="text-white hover:text-gray-200"
          >
            <svg className="h-7 w-7 sm:h-8 sm:w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
          <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-6">
            <div className="flex-1">
              <label className="block text-sm text-gray-600 mb-2 font-medium">搜索原因</label>
              <input
                type="text"
                placeholder="输入原因关键词..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base"
              />
            </div>
            <div className="w-full md:w-56">
              <label className="block text-sm text-gray-600 mb-2 font-medium">开始日期</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base"
              />
            </div>
            <div className="w-full md:w-56">
              <label className="block text-sm text-gray-600 mb-2 font-medium">结束日期</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base"
              />
            </div>
            <div className="flex items-end">
              <button
                onClick={() => {
                  setSearchTerm('');
                  setStartDate('');
                  setEndDate('');
                }}
                className="px-4 py-3 bg-gray-100 text-gray-700 rounded-md text-base hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-transparent"
              >
                重置
              </button>
            </div>
          </div>
        </div>

        <div className="px-6 py-4">
          <div className="flex justify-between items-center mb-3">
            <div className="text-base text-gray-700 font-medium">
              共 {filteredRecords.length} 条记录
            </div>
            <div className="text-lg font-bold">
              总积分变化: <span className={totalChange >= 0 ? 'text-green-600' : 'text-red-600'}>
                {totalChange >= 0 ? '+' : ''}{formatScore(totalChange)}
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">
                    时间
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">
                    操作类型
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">
                    积分
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">
                    原因
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">
                    操作人
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredRecords.map((record) => (
                  <tr key={record.id} className="hover:bg-gray-50">
                    <td className="px-4 sm:px-6 py-2 sm:py-3 whitespace-nowrap text-sm sm:text-base text-gray-500">
                      {formatDateTime(record.time)}
                    </td>
                    <td className="px-4 sm:px-6 py-2 sm:py-3 whitespace-nowrap">
                      <span className={`px-2 sm:px-3 inline-flex text-xs sm:text-sm leading-5 sm:leading-6 font-semibold rounded-full ${record.type === 'add' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {record.type === 'add' ? '增加' : '扣除'}
                      </span>
                    </td>
                    <td className="px-4 sm:px-6 py-2 sm:py-3 whitespace-nowrap text-sm sm:text-base">
                      <span className={record.type === 'add' ? 'text-green-600 font-bold' : 'text-red-600 font-bold'}>
                        {record.type === 'add' ? '+' : '-'}{formatScore(record.score)}
                      </span>
                    </td>
                    <td className="px-4 sm:px-6 py-2 sm:py-3 whitespace-nowrap text-sm sm:text-base text-gray-900">
                      {record.reason}
                    </td>
                    <td className="px-4 sm:px-6 py-2 sm:py-3 whitespace-nowrap text-sm sm:text-base text-gray-500">
                      {record.operator}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredRecords.length === 0 && (
            <div className="text-center py-10 text-gray-500">
              没有找到符合条件的记录
            </div>
          )}
        </div>

        <div className="px-4 py-3 bg-gray-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  );
};

export default HistoryModal;
