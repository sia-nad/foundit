import React from 'react';
import { MapPin, Calendar, Mail, Tag } from 'lucide-react';
import { format } from 'date-fns';

const ItemCard = ({ report, apiUrl }) => {
  return (
    <div className="glass-effect rounded-2xl p-6 card-hover" data-testid={`item-card-${report.report_id}`}>
      {/* Image */}
      {report.image_ref && (
        <div className="mb-4 rounded-xl overflow-hidden">
          <img
            src={`${apiUrl}/images/${report.image_ref}`}
            alt={report.item_description}
            className="w-full h-48 object-cover"
            data-testid={`item-image-${report.report_id}`}
          />
        </div>
      )}

      {/* Badge */}
      <div className="mb-3">
        <span
          className={report.report_type === 'Lost' ? 'badge-lost' : 'badge-found'}
          data-testid={`item-type-badge-${report.report_id}`}
        >
          {report.report_type}
        </span>
      </div>

      {/* Category */}
      <div className="flex items-center gap-2 mb-2 text-gray-700">
        <Tag size={16} className="text-pink-600" />
        <span className="font-semibold text-sm">{report.item_category}</span>
      </div>

      {/* Description */}
      <p className="text-gray-800 font-medium mb-3 line-clamp-2" data-testid={`item-description-${report.report_id}`}>
        {report.item_description}
      </p>

      {/* Location */}
      <div className="flex items-center gap-2 mb-2 text-sm text-gray-600">
        <MapPin size={16} className="text-pink-600" />
        <span>{report.location}</span>
      </div>

      {/* Date */}
      <div className="flex items-center gap-2 mb-3 text-sm text-gray-600">
        <Calendar size={16} className="text-pink-600" />
        <span>{format(new Date(report.date_reported), 'MMM dd, yyyy')}</span>
      </div>

      {/* Ticket Number */}
      <div className="flex items-center gap-2 text-sm text-gray-600 pt-3 border-t border-gray-200">
        <Mail size={16} className="text-pink-600" />
        <span className="font-mono font-semibold" data-testid={`ticket-number-${report.report_id}`}>
          {report.ticket_number}
        </span>
      </div>
    </div>
  );
};

export default ItemCard;
