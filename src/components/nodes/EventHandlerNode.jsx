import { memo } from 'react'
import { Handle, Position } from 'reactflow'
import { getFieldTypeIcon } from '../../utils/fieldTypeMapping'

function EventHandlerNode({ data, selected }) {
  const { label, originalData } = data
  const { objectName, eventType, fieldTypePrefix } = originalData || {}
  const fieldIcon = getFieldTypeIcon(fieldTypePrefix)

  return (
    <div className={`custom-node event-handler-node ${selected ? 'selected' : ''}`}>
      <Handle type="target" position={Position.Top} />

      <div className="custom-node-icon">⚡</div>

      <div className="custom-node-content">
        <div className="custom-node-title">{objectName || label}</div>
        <div className="custom-node-subtitle">{eventType || 'onChange'}</div>
        {fieldTypePrefix && (
          <div className="field-type-badge">
            <span>{fieldIcon}</span>
            <span>{fieldTypePrefix}</span>
          </div>
        )}
      </div>

      <Handle type="source" position={Position.Bottom} />
    </div>
  )
}

export default memo(EventHandlerNode)
