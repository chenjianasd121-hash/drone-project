"""AUTO-GENERATED from contracts/schemas/domain.json. DO NOT EDIT."""

from __future__ import annotations

import json
from dataclasses import dataclass
from enum import Enum
from typing import Any, ClassVar

from cloudwing_agent.contract_model import ContractModel

CONTRACT_SHA256 = "8ad21a902162690c12263380bd08315a8dd9601cd353e23da4ee1f8f8f2068a1"

class RoleCode(str, Enum):
    USER = "USER"
    OPERATOR = "OPERATOR"
    ADMIN = "ADMIN"

class OrderStatus(str, Enum):
    CREATED = "CREATED"
    CONFIRMED = "CONFIRMED"
    DISPATCHING = "DISPATCHING"
    DELIVERING = "DELIVERING"
    DELIVERED = "DELIVERED"
    COMPLETED = "COMPLETED"
    CANCELLED = "CANCELLED"
    FAILED = "FAILED"

class MissionStatus(str, Enum):
    CREATED = "CREATED"
    ASSIGNED = "ASSIGNED"
    PREPARING = "PREPARING"
    TAKEOFF = "TAKEOFF"
    EN_ROUTE = "EN_ROUTE"
    TARGET_APPROACH = "TARGET_APPROACH"
    VISION_SEARCH = "VISION_SEARCH"
    VISION_ALIGN = "VISION_ALIGN"
    HOVER = "HOVER"
    DROP = "DROP"
    DELIVERED = "DELIVERED"
    RETURN_HOME = "RETURN_HOME"
    COMPLETED = "COMPLETED"
    FAILED = "FAILED"
    ABORTED = "ABORTED"

class CommandStatus(str, Enum):
    CREATED = "CREATED"
    SENT = "SENT"
    RECEIVED = "RECEIVED"
    ACKNOWLEDGED = "ACKNOWLEDGED"
    EXECUTING = "EXECUTING"
    SUCCEEDED = "SUCCEEDED"
    REJECTED = "REJECTED"
    FAILED = "FAILED"
    TIMED_OUT = "TIMED_OUT"

class DroneStatus(str, Enum):
    OFFLINE = "OFFLINE"
    AVAILABLE = "AVAILABLE"
    ASSIGNED = "ASSIGNED"
    EXECUTING = "EXECUTING"
    MAINTENANCE = "MAINTENANCE"
    DISABLED = "DISABLED"

class AgentStatus(str, Enum):
    OFFLINE = "OFFLINE"
    ONLINE = "ONLINE"
    BUSY = "BUSY"
    DISABLED = "DISABLED"

class MediaStreamStatus(str, Enum):
    OFFLINE = "OFFLINE"
    STARTING = "STARTING"
    LIVE = "LIVE"
    INTERRUPTED = "INTERRUPTED"

MQTT_CONTRACT_SHA256 = "5a4eb4ecb7b85072057032ec1af3c6e4e83e064d1ccfeca7ed427cf51aaefad3"
MQTT_TOPICS: list[dict[str, Any]] = json.loads(r'''[
  {
    "name": "cloudwing/agents/{agent_id}/commands",
    "direction": "SERVER_TO_AGENT",
    "qos": 1,
    "retained": false,
    "payload": "MissionCommand"
  },
  {
    "name": "cloudwing/agents/{agent_id}/command-acks",
    "direction": "AGENT_TO_SERVER",
    "qos": 1,
    "retained": false,
    "payload": "CommandAck"
  },
  {
    "name": "cloudwing/agents/{agent_id}/heartbeat",
    "direction": "AGENT_TO_SERVER",
    "qos": 1,
    "retained": true,
    "payload": "AgentHeartbeat"
  },
  {
    "name": "cloudwing/drones/{drone_id}/telemetry",
    "direction": "AGENT_TO_SERVER",
    "qos": 0,
    "retained": true,
    "payload_ref": "../schemas/domain.json#/$defs/TelemetryPayload"
  },
  {
    "name": "cloudwing/missions/{mission_id}/events",
    "direction": "AGENT_TO_SERVER",
    "qos": 1,
    "retained": false,
    "payload": "MissionEventPayload"
  },
  {
    "name": "cloudwing/missions/{mission_id}/vision",
    "direction": "AGENT_TO_SERVER",
    "qos": 0,
    "retained": false,
    "payload_ref": "../schemas/domain.json#/$defs/VisionStatusPayload"
  },
  {
    "name": "cloudwing/agents/{agent_id}/health",
    "direction": "AGENT_TO_SERVER",
    "qos": 1,
    "retained": true,
    "payload": "HealthPayload"
  }
]''')
MQTT_SCHEMA_VERSION = "1.0.0"
STATE_CONTRACT_SHA256 = "3a77acbb59b1e54d12dcf014e994151cd9e5876c2a335f1ad146be263e88a846"
SCHEMAS: dict[str, Any] = json.loads(r'''{
  "RoleCode": {
    "type": "string",
    "enum": [
      "USER",
      "OPERATOR",
      "ADMIN"
    ]
  },
  "OrderStatus": {
    "type": "string",
    "enum": [
      "CREATED",
      "CONFIRMED",
      "DISPATCHING",
      "DELIVERING",
      "DELIVERED",
      "COMPLETED",
      "CANCELLED",
      "FAILED"
    ]
  },
  "MissionStatus": {
    "type": "string",
    "enum": [
      "CREATED",
      "ASSIGNED",
      "PREPARING",
      "TAKEOFF",
      "EN_ROUTE",
      "TARGET_APPROACH",
      "VISION_SEARCH",
      "VISION_ALIGN",
      "HOVER",
      "DROP",
      "DELIVERED",
      "RETURN_HOME",
      "COMPLETED",
      "FAILED",
      "ABORTED"
    ]
  },
  "CommandStatus": {
    "type": "string",
    "enum": [
      "CREATED",
      "SENT",
      "RECEIVED",
      "ACKNOWLEDGED",
      "EXECUTING",
      "SUCCEEDED",
      "REJECTED",
      "FAILED",
      "TIMED_OUT"
    ]
  },
  "DroneStatus": {
    "type": "string",
    "enum": [
      "OFFLINE",
      "AVAILABLE",
      "ASSIGNED",
      "EXECUTING",
      "MAINTENANCE",
      "DISABLED"
    ]
  },
  "AgentStatus": {
    "type": "string",
    "enum": [
      "OFFLINE",
      "ONLINE",
      "BUSY",
      "DISABLED"
    ]
  },
  "MediaStreamStatus": {
    "type": "string",
    "enum": [
      "OFFLINE",
      "STARTING",
      "LIVE",
      "INTERRUPTED"
    ]
  },
  "ErrorResponse": {
    "type": "object",
    "additionalProperties": false,
    "required": [
      "error_code",
      "message",
      "request_id",
      "occurred_at"
    ],
    "properties": {
      "error_code": {
        "type": "string"
      },
      "message": {
        "type": "string"
      },
      "request_id": {
        "type": "string"
      },
      "occurred_at": {
        "type": "string",
        "format": "date-time"
      },
      "details": {
        "type": [
          "object",
          "null"
        ]
      }
    }
  },
  "LoginRequest": {
    "type": "object",
    "additionalProperties": false,
    "required": [
      "username",
      "password"
    ],
    "properties": {
      "username": {
        "type": "string",
        "minLength": 1,
        "maxLength": 100,
        "description": "\u767b\u5f55\u8d26\u53f7\u6216\u5df2\u7ed1\u5b9a\u7684\u4e2d\u56fd\u5927\u9646 11 \u4f4d\u624b\u673a\u53f7\u3002\u5b57\u6bb5\u540d\u4fdd\u7559 username\uff0c\u670d\u52a1\u7aef\u53bb\u9664\u9996\u5c3e\u7a7a\u767d\uff1b\u6709\u6b67\u4e49\u7684\u8d26\u53f7/\u624b\u673a\u53f7\u5339\u914d\u62d2\u7edd\u767b\u5f55\u3002"
      },
      "password": {
        "type": "string",
        "minLength": 1,
        "maxLength": 72
      },
      "sms_code": {
        "type": "string",
        "maxLength": 4,
        "description": "\u4ec5 USER \u672c\u5730\u5f00\u53d1\u767b\u5f55\u4f7f\u7528\u56fa\u5b9a 1234\uff1b\u670d\u52a1\u7aef\u9700\u663e\u5f0f\u542f\u7528\u5f00\u53d1\u914d\u7f6e\uff0c\u4e0d\u53d1\u9001\u77ed\u4fe1\u3002"
      },
      "captcha_id": {
        "type": "string",
        "maxLength": 64
      },
      "captcha_code": {
        "type": "string",
        "maxLength": 4,
        "description": "\u56fe\u7247\u9a8c\u8bc1\u7801\uff0c\u4e0d\u533a\u5206\u5927\u5c0f\u5199\u3002OPERATOR/ADMIN \u5fc5\u586b\uff0c\u5355\u6b21\u4f7f\u7528\uff0c120 \u79d2\u8fc7\u671f\u3002"
      }
    }
  },
  "LoginResponse": {
    "type": "object",
    "additionalProperties": false,
    "required": [
      "access_token",
      "expires_at",
      "user_id",
      "display_name",
      "roles"
    ],
    "properties": {
      "access_token": {
        "type": "string"
      },
      "expires_at": {
        "type": "string",
        "format": "date-time"
      },
      "user_id": {
        "type": "string"
      },
      "display_name": {
        "type": "string"
      },
      "roles": {
        "type": "array",
        "items": {
          "$ref": "#/$defs/RoleCode"
        },
        "uniqueItems": true
      }
    }
  },
  "OrderCreateRequest": {
    "type": "object",
    "additionalProperties": false,
    "required": [
      "station_id",
      "node_id",
      "recipient_name",
      "recipient_phone",
      "package_name",
      "package_type",
      "package_quantity",
      "package_weight_kg"
    ],
    "properties": {
      "station_id": {
        "type": "string"
      },
      "node_id": {
        "type": "string"
      },
      "recipient_name": {
        "type": "string"
      },
      "recipient_phone": {
        "type": "string"
      },
      "package_name": {
        "type": "string"
      },
      "package_type": {
        "type": "string"
      },
      "package_quantity": {
        "type": "integer",
        "minimum": 1
      },
      "package_weight_kg": {
        "type": "number",
        "exclusiveMinimum": 0
      },
      "remark": {
        "type": [
          "string",
          "null"
        ]
      }
    }
  },
  "OrderSummary": {
    "type": "object",
    "additionalProperties": false,
    "required": [
      "order_id",
      "order_no",
      "user_id",
      "station_id",
      "node_id",
      "status",
      "version",
      "created_at",
      "updated_at"
    ],
    "properties": {
      "order_id": {
        "type": "string"
      },
      "order_no": {
        "type": "string"
      },
      "user_id": {
        "type": "string"
      },
      "station_id": {
        "type": "string"
      },
      "node_id": {
        "type": "string"
      },
      "status": {
        "$ref": "#/$defs/OrderStatus"
      },
      "active_mission_id": {
        "type": [
          "string",
          "null"
        ]
      },
      "version": {
        "type": "integer",
        "minimum": 0,
        "description": "Order version; use expected_version for writes."
      },
      "created_at": {
        "type": "string",
        "format": "date-time"
      },
      "updated_at": {
        "type": "string",
        "format": "date-time"
      }
    }
  },
  "OrderActionRequest": {
    "type": "object",
    "additionalProperties": false,
    "required": [
      "reason",
      "expected_version"
    ],
    "properties": {
      "reason": {
        "type": "string"
      },
      "expected_version": {
        "type": "integer",
        "minimum": 0
      }
    }
  },
  "MissionCreateRequest": {
    "type": "object",
    "additionalProperties": false,
    "required": [
      "order_id",
      "drone_id",
      "agent_id",
      "expected_order_version"
    ],
    "properties": {
      "order_id": {
        "type": "string"
      },
      "drone_id": {
        "type": "string"
      },
      "agent_id": {
        "type": "string"
      },
      "expected_order_version": {
        "type": "integer",
        "minimum": 0
      }
    }
  },
  "MissionActionRequest": {
    "type": "object",
    "additionalProperties": false,
    "required": [
      "reason",
      "expected_version"
    ],
    "properties": {
      "reason": {
        "type": "string"
      },
      "expected_version": {
        "type": "integer",
        "minimum": 0
      }
    }
  },
  "MissionSummary": {
    "type": "object",
    "additionalProperties": false,
    "required": [
      "mission_id",
      "order_id",
      "drone_id",
      "agent_id",
      "status",
      "target_latitude_deg",
      "target_longitude_deg",
      "target_april_tag_id",
      "config_version",
      "last_event_sequence",
      "version",
      "created_at",
      "updated_at"
    ],
    "properties": {
      "mission_id": {
        "type": "string"
      },
      "order_id": {
        "type": "string"
      },
      "drone_id": {
        "type": "string"
      },
      "agent_id": {
        "type": "string"
      },
      "status": {
        "$ref": "#/$defs/MissionStatus"
      },
      "target_latitude_deg": {
        "type": "number",
        "minimum": -90,
        "maximum": 90
      },
      "target_longitude_deg": {
        "type": "number",
        "minimum": -180,
        "maximum": 180
      },
      "target_april_tag_id": {
        "type": "integer",
        "minimum": 0
      },
      "config_version": {
        "type": "string"
      },
      "last_event_sequence": {
        "type": "integer",
        "minimum": 0
      },
      "version": {
        "type": "integer",
        "minimum": 0
      },
      "created_at": {
        "type": "string",
        "format": "date-time"
      },
      "updated_at": {
        "type": "string",
        "format": "date-time"
      }
    }
  },
  "MissionEvent": {
    "type": "object",
    "additionalProperties": false,
    "required": [
      "event_id",
      "mission_id",
      "sequence",
      "event_type",
      "occurred_at",
      "source",
      "is_simulated"
    ],
    "properties": {
      "event_id": {
        "type": "string"
      },
      "mission_id": {
        "type": "string"
      },
      "sequence": {
        "type": "integer",
        "minimum": 1
      },
      "event_type": {
        "type": "string"
      },
      "from_state": {
        "type": [
          "string",
          "null"
        ]
      },
      "to_state": {
        "type": [
          "string",
          "null"
        ]
      },
      "reason": {
        "type": [
          "string",
          "null"
        ]
      },
      "occurred_at": {
        "type": "string",
        "format": "date-time"
      },
      "source": {
        "type": "string"
      },
      "is_simulated": {
        "type": "boolean"
      }
    }
  },
  "TrackPoint": {
    "type": "object",
    "additionalProperties": false,
    "required": [
      "track_point_id",
      "mission_id",
      "drone_id",
      "latitude_deg",
      "longitude_deg",
      "captured_at",
      "is_simulated"
    ],
    "properties": {
      "track_point_id": {
        "type": "string"
      },
      "mission_id": {
        "type": "string"
      },
      "drone_id": {
        "type": "string"
      },
      "latitude_deg": {
        "type": "number",
        "minimum": -90,
        "maximum": 90
      },
      "longitude_deg": {
        "type": "number",
        "minimum": -180,
        "maximum": 180
      },
      "relative_altitude_m": {
        "type": [
          "number",
          "null"
        ]
      },
      "heading_deg": {
        "type": [
          "number",
          "null"
        ]
      },
      "captured_at": {
        "type": "string",
        "format": "date-time"
      },
      "is_simulated": {
        "type": "boolean"
      }
    }
  },
  "DroneSummary": {
    "type": "object",
    "additionalProperties": false,
    "required": [
      "drone_id",
      "drone_name",
      "status"
    ],
    "properties": {
      "drone_id": {
        "type": "string"
      },
      "drone_name": {
        "type": "string"
      },
      "model": {
        "type": [
          "string",
          "null"
        ]
      },
      "flight_controller_type": {
        "type": "string"
      },
      "status": {
        "$ref": "#/$defs/DroneStatus"
      },
      "agent_id": {
        "type": [
          "string",
          "null"
        ]
      },
      "active_mission_id": {
        "type": [
          "string",
          "null"
        ]
      },
      "is_online": {
        "type": "boolean"
      },
      "is_busy": {
        "type": "boolean"
      },
      "is_reconciliation_required": {
        "type": "boolean"
      },
      "can_assign": {
        "type": "boolean"
      }
    }
  },
  "AgentSummary": {
    "type": "object",
    "additionalProperties": false,
    "required": [
      "agent_id",
      "drone_id",
      "agent_version",
      "status"
    ],
    "properties": {
      "agent_id": {
        "type": "string"
      },
      "drone_id": {
        "type": [
          "string",
          "null"
        ]
      },
      "agent_version": {
        "type": "string"
      },
      "status": {
        "$ref": "#/$defs/AgentStatus"
      },
      "last_heartbeat_at": {
        "type": [
          "string",
          "null"
        ],
        "format": "date-time"
      },
      "config_version": {
        "type": "string"
      },
      "active_mission_id": {
        "type": [
          "string",
          "null"
        ]
      },
      "is_online": {
        "type": "boolean"
      },
      "is_busy": {
        "type": "boolean"
      },
      "is_reconciliation_required": {
        "type": "boolean"
      },
      "can_assign": {
        "type": "boolean"
      }
    }
  },
  "DeliveryStation": {
    "type": "object",
    "additionalProperties": false,
    "required": [
      "station_id",
      "station_name",
      "latitude_deg",
      "longitude_deg",
      "status"
    ],
    "properties": {
      "station_id": {
        "type": "string"
      },
      "station_name": {
        "type": "string"
      },
      "latitude_deg": {
        "type": "number",
        "minimum": -90,
        "maximum": 90
      },
      "longitude_deg": {
        "type": "number",
        "minimum": -180,
        "maximum": 180
      },
      "status": {
        "type": "string",
        "enum": [
          "ENABLED",
          "DISABLED"
        ]
      }
    }
  },
  "DeliveryNode": {
    "type": "object",
    "additionalProperties": false,
    "required": [
      "node_id",
      "node_name",
      "latitude_deg",
      "longitude_deg",
      "april_tag_id",
      "status"
    ],
    "properties": {
      "node_id": {
        "type": "string"
      },
      "node_name": {
        "type": "string"
      },
      "station_id": {
        "type": [
          "string",
          "null"
        ]
      },
      "latitude_deg": {
        "type": "number",
        "minimum": -90,
        "maximum": 90
      },
      "longitude_deg": {
        "type": "number",
        "minimum": -180,
        "maximum": 180
      },
      "april_tag_id": {
        "type": "integer",
        "minimum": 0
      },
      "status": {
        "type": "string",
        "enum": [
          "ENABLED",
          "DISABLED"
        ]
      }
    }
  },
  "TelemetryPayload": {
    "type": "object",
    "additionalProperties": false,
    "required": [
      "captured_at",
      "is_simulated"
    ],
    "properties": {
      "captured_at": {
        "type": "string",
        "format": "date-time"
      },
      "latitude_deg": {
        "type": [
          "number",
          "null"
        ],
        "minimum": -90,
        "maximum": 90
      },
      "longitude_deg": {
        "type": [
          "number",
          "null"
        ],
        "minimum": -180,
        "maximum": 180
      },
      "relative_altitude_m": {
        "type": [
          "number",
          "null"
        ]
      },
      "absolute_altitude_m": {
        "type": [
          "number",
          "null"
        ]
      },
      "ground_speed_m_s": {
        "type": [
          "number",
          "null"
        ]
      },
      "vertical_speed_m_s": {
        "type": [
          "number",
          "null"
        ]
      },
      "heading_deg": {
        "type": [
          "number",
          "null"
        ]
      },
      "roll_deg": {
        "type": [
          "number",
          "null"
        ]
      },
      "pitch_deg": {
        "type": [
          "number",
          "null"
        ]
      },
      "yaw_deg": {
        "type": [
          "number",
          "null"
        ]
      },
      "battery_voltage_v": {
        "type": [
          "number",
          "null"
        ]
      },
      "battery_current_a": {
        "type": [
          "number",
          "null"
        ]
      },
      "battery_remaining_pct": {
        "type": [
          "number",
          "null"
        ],
        "minimum": 0,
        "maximum": 100
      },
      "flight_mode": {
        "type": [
          "string",
          "null"
        ]
      },
      "is_armed": {
        "type": [
          "boolean",
          "null"
        ]
      },
      "gps_fix_type": {
        "type": [
          "integer",
          "null"
        ]
      },
      "satellite_count": {
        "type": [
          "integer",
          "null"
        ]
      },
      "rtk_status": {
        "type": [
          "string",
          "null"
        ]
      },
      "optical_flow_status": {
        "type": [
          "string",
          "null"
        ]
      },
      "is_simulated": {
        "type": "boolean"
      }
    }
  },
  "VisionStatusPayload": {
    "type": "object",
    "additionalProperties": false,
    "required": [
      "captured_at",
      "target_april_tag_id",
      "is_target_detected",
      "valid_until",
      "is_aligned"
    ],
    "properties": {
      "captured_at": {
        "type": "string",
        "format": "date-time"
      },
      "target_april_tag_id": {
        "type": "integer",
        "minimum": 0
      },
      "detected_april_tag_id": {
        "type": [
          "integer",
          "null"
        ],
        "minimum": 0
      },
      "is_target_detected": {
        "type": "boolean"
      },
      "offset_x_m": {
        "type": [
          "number",
          "null"
        ]
      },
      "offset_y_m": {
        "type": [
          "number",
          "null"
        ]
      },
      "yaw_error_deg": {
        "type": [
          "number",
          "null"
        ]
      },
      "confidence": {
        "type": [
          "number",
          "null"
        ],
        "minimum": 0,
        "maximum": 1
      },
      "valid_until": {
        "type": "string",
        "format": "date-time"
      },
      "is_aligned": {
        "type": "boolean"
      }
    }
  },
  "MediaPlaybackResponse": {
    "type": "object",
    "additionalProperties": false,
    "required": [
      "stream_id",
      "drone_id",
      "status"
    ],
    "properties": {
      "stream_id": {
        "type": "string"
      },
      "drone_id": {
        "type": "string"
      },
      "status": {
        "$ref": "#/$defs/MediaStreamStatus"
      },
      "playback_url": {
        "type": [
          "string",
          "null"
        ]
      },
      "token_expires_at": {
        "type": [
          "string",
          "null"
        ],
        "format": "date-time"
      },
      "last_seen_at": {
        "type": [
          "string",
          "null"
        ],
        "format": "date-time"
      }
    }
  },
  "MessageEnvelope": {
    "type": "object",
    "required": [
      "schema_version",
      "message_id",
      "message_type",
      "occurred_at",
      "producer",
      "trace_id",
      "payload"
    ],
    "properties": {
      "schema_version": {
        "type": "string"
      },
      "message_id": {
        "type": "string"
      },
      "message_type": {
        "type": "string"
      },
      "occurred_at": {
        "type": "string",
        "format": "date-time"
      },
      "producer": {
        "type": "string",
        "enum": [
          "SERVER",
          "AGENT"
        ]
      },
      "correlation_id": {
        "type": [
          "string",
          "null"
        ]
      },
      "trace_id": {
        "type": "string"
      },
      "agent_id": {
        "type": [
          "string",
          "null"
        ]
      },
      "drone_id": {
        "type": [
          "string",
          "null"
        ]
      },
      "mission_id": {
        "type": [
          "string",
          "null"
        ]
      },
      "payload": {
        "type": "object"
      }
    }
  },
  "MissionCommand": {
    "type": "object",
    "required": [
      "command_id",
      "command_type",
      "issued_at",
      "expires_at",
      "expected_mission_version",
      "config_version"
    ],
    "properties": {
      "command_id": {
        "type": "string"
      },
      "command_type": {
        "type": "string",
        "enum": [
          "MISSION_START",
          "MISSION_ABORT",
          "STATE_QUERY"
        ]
      },
      "issued_at": {
        "type": "string",
        "format": "date-time"
      },
      "expires_at": {
        "type": "string",
        "format": "date-time"
      },
      "expected_mission_version": {
        "type": "integer",
        "minimum": 0
      },
      "config_version": {
        "type": "string"
      },
      "mission": {
        "type": [
          "object",
          "null"
        ]
      },
      "reason": {
        "type": [
          "string",
          "null"
        ]
      },
      "simulation_origin": {
        "type": [
          "object",
          "null"
        ],
        "description": "Frozen dispatch station used only to initialize the simulated flight controller for MISSION_START.",
        "additionalProperties": false,
        "required": [
          "station_id",
          "latitude_deg",
          "longitude_deg"
        ],
        "properties": {
          "station_id": {
            "type": "string",
            "minLength": 1
          },
          "latitude_deg": {
            "type": "number",
            "minimum": -90,
            "maximum": 90
          },
          "longitude_deg": {
            "type": "number",
            "minimum": -180,
            "maximum": 180
          }
        }
      }
    }
  },
  "CommandAck": {
    "type": "object",
    "required": [
      "command_id",
      "status",
      "message",
      "acknowledged_at"
    ],
    "properties": {
      "command_id": {
        "type": "string"
      },
      "status": {
        "$ref": "../schemas/domain.json#/$defs/CommandStatus"
      },
      "error_code": {
        "type": [
          "string",
          "null"
        ]
      },
      "message": {
        "type": "string"
      },
      "acknowledged_at": {
        "type": "string",
        "format": "date-time"
      },
      "flight_controller_ack": {
        "type": [
          "object",
          "null"
        ]
      }
    }
  },
  "AgentHeartbeat": {
    "type": "object",
    "required": [
      "agent_version",
      "agent_status",
      "modules"
    ],
    "properties": {
      "agent_version": {
        "type": "string"
      },
      "agent_status": {
        "$ref": "../schemas/domain.json#/$defs/AgentStatus"
      },
      "active_mission_id": {
        "type": [
          "string",
          "null"
        ]
      },
      "modules": {
        "type": "object"
      }
    }
  },
  "MissionEventPayload": {
    "type": "object",
    "required": [
      "event_id",
      "sequence",
      "event_type",
      "occurred_at"
    ],
    "properties": {
      "event_id": {
        "type": "string"
      },
      "sequence": {
        "type": "integer",
        "minimum": 1
      },
      "event_type": {
        "type": "string"
      },
      "from_state": {
        "type": [
          "string",
          "null"
        ]
      },
      "to_state": {
        "type": [
          "string",
          "null"
        ]
      },
      "reason": {
        "type": [
          "string",
          "null"
        ]
      },
      "occurred_at": {
        "type": "string",
        "format": "date-time"
      },
      "is_simulated": {
        "type": "boolean"
      }
    }
  },
  "HealthPayload": {
    "type": "object",
    "required": [
      "modules",
      "is_simulated"
    ],
    "properties": {
      "modules": {
        "type": "object"
      },
      "is_simulated": {
        "type": "boolean"
      }
    }
  }
}''')
STATE_MACHINES: dict[str, Any] = {'OrderStatus': {'initial': 'CREATED',
                 'terminal': ['COMPLETED', 'CANCELLED', 'FAILED'],
                 'transitions': [['CREATED', 'CONFIRMED'],
                                 ['CREATED', 'CANCELLED'],
                                 ['CONFIRMED', 'DISPATCHING'],
                                 ['CONFIRMED', 'CANCELLED'],
                                 ['DISPATCHING', 'DELIVERING'],
                                 ['DISPATCHING', 'CANCELLED'],
                                 ['DISPATCHING', 'FAILED'],
                                 ['DELIVERING', 'DELIVERED'],
                                 ['DELIVERING', 'FAILED'],
                                 ['DELIVERING', 'CANCELLED'],
                                 ['DELIVERED', 'COMPLETED'],
                                 ['DELIVERED', 'FAILED']]},
 'MissionStatus': {'initial': 'CREATED',
                   'terminal': ['COMPLETED', 'FAILED', 'ABORTED'],
                   'transitions': [['CREATED', 'ASSIGNED'],
                                   ['CREATED', 'FAILED'],
                                   ['ASSIGNED', 'PREPARING'],
                                   ['ASSIGNED', 'ABORTED'],
                                   ['ASSIGNED', 'FAILED'],
                                   ['PREPARING', 'TAKEOFF'],
                                   ['PREPARING', 'ABORTED'],
                                   ['PREPARING', 'FAILED'],
                                   ['TAKEOFF', 'EN_ROUTE'],
                                   ['TAKEOFF', 'ABORTED'],
                                   ['TAKEOFF', 'FAILED'],
                                   ['EN_ROUTE', 'TARGET_APPROACH'],
                                   ['EN_ROUTE', 'ABORTED'],
                                   ['EN_ROUTE', 'FAILED'],
                                   ['TARGET_APPROACH', 'VISION_SEARCH'],
                                   ['TARGET_APPROACH', 'ABORTED'],
                                   ['TARGET_APPROACH', 'FAILED'],
                                   ['VISION_SEARCH', 'VISION_ALIGN'],
                                   ['VISION_SEARCH', 'ABORTED'],
                                   ['VISION_SEARCH', 'FAILED'],
                                   ['VISION_ALIGN', 'VISION_SEARCH'],
                                   ['VISION_ALIGN', 'HOVER'],
                                   ['VISION_ALIGN', 'ABORTED'],
                                   ['VISION_ALIGN', 'FAILED'],
                                   ['HOVER', 'VISION_ALIGN'],
                                   ['HOVER', 'DROP'],
                                   ['HOVER', 'ABORTED'],
                                   ['HOVER', 'FAILED'],
                                   ['DROP', 'DELIVERED'],
                                   ['DROP', 'ABORTED'],
                                   ['DROP', 'FAILED'],
                                   ['DELIVERED', 'RETURN_HOME'],
                                   ['DELIVERED', 'FAILED'],
                                   ['RETURN_HOME', 'COMPLETED'],
                                   ['RETURN_HOME', 'FAILED']]},
 'CommandStatus': {'initial': 'CREATED',
                   'terminal': ['SUCCEEDED', 'REJECTED', 'FAILED', 'TIMED_OUT'],
                   'transitions': [['CREATED', 'SENT'],
                                   ['SENT', 'RECEIVED'],
                                   ['SENT', 'TIMED_OUT'],
                                   ['RECEIVED', 'ACKNOWLEDGED'],
                                   ['RECEIVED', 'REJECTED'],
                                   ['RECEIVED', 'TIMED_OUT'],
                                   ['ACKNOWLEDGED', 'EXECUTING'],
                                   ['ACKNOWLEDGED', 'FAILED'],
                                   ['ACKNOWLEDGED', 'TIMED_OUT'],
                                   ['EXECUTING', 'SUCCEEDED'],
                                   ['EXECUTING', 'FAILED'],
                                   ['EXECUTING', 'TIMED_OUT']]}}

@dataclass(frozen=True, slots=True, kw_only=True)
class MissionSummary(ContractModel):
    schema_name: ClassVar[str] = "MissionSummary"
    mission_id: str
    order_id: str
    drone_id: str
    agent_id: str
    status: MissionStatus
    target_latitude_deg: float
    target_longitude_deg: float
    target_april_tag_id: int
    config_version: str
    last_event_sequence: int
    version: int
    created_at: str
    updated_at: str

@dataclass(frozen=True, slots=True, kw_only=True)
class MissionEvent(ContractModel):
    schema_name: ClassVar[str] = "MissionEvent"
    event_id: str
    mission_id: str
    sequence: int
    event_type: str
    from_state: str | None = None
    to_state: str | None = None
    reason: str | None = None
    occurred_at: str
    source: str
    is_simulated: bool

@dataclass(frozen=True, slots=True, kw_only=True)
class VisionStatusPayload(ContractModel):
    schema_name: ClassVar[str] = "VisionStatusPayload"
    captured_at: str
    target_april_tag_id: int
    detected_april_tag_id: int | None = None
    is_target_detected: bool
    offset_x_m: float | None = None
    offset_y_m: float | None = None
    yaw_error_deg: float | None = None
    confidence: float | None = None
    valid_until: str
    is_aligned: bool

@dataclass(frozen=True, slots=True, kw_only=True)
class TelemetryPayload(ContractModel):
    schema_name: ClassVar[str] = "TelemetryPayload"
    captured_at: str
    latitude_deg: float | None = None
    longitude_deg: float | None = None
    relative_altitude_m: float | None = None
    absolute_altitude_m: float | None = None
    ground_speed_m_s: float | None = None
    vertical_speed_m_s: float | None = None
    heading_deg: float | None = None
    roll_deg: float | None = None
    pitch_deg: float | None = None
    yaw_deg: float | None = None
    battery_voltage_v: float | None = None
    battery_current_a: float | None = None
    battery_remaining_pct: float | None = None
    flight_mode: str | None = None
    is_armed: bool | None = None
    gps_fix_type: int | None = None
    satellite_count: int | None = None
    rtk_status: str | None = None
    optical_flow_status: str | None = None
    is_simulated: bool

@dataclass(frozen=True, slots=True, kw_only=True)
class MessageEnvelope(ContractModel):
    schema_name: ClassVar[str] = "MessageEnvelope"
    schema_version: str
    message_id: str
    message_type: str
    occurred_at: str
    producer: str
    correlation_id: str | None = None
    trace_id: str
    agent_id: str | None = None
    drone_id: str | None = None
    mission_id: str | None = None
    payload: dict[str, Any]

@dataclass(frozen=True, slots=True, kw_only=True)
class MissionCommand(ContractModel):
    schema_name: ClassVar[str] = "MissionCommand"
    command_id: str
    command_type: str
    issued_at: str
    expires_at: str
    expected_mission_version: int
    config_version: str
    mission: dict[str, Any] | None = None
    reason: str | None = None
    simulation_origin: dict[str, Any] | None = None

@dataclass(frozen=True, slots=True, kw_only=True)
class CommandAck(ContractModel):
    schema_name: ClassVar[str] = "CommandAck"
    command_id: str
    status: CommandStatus
    error_code: str | None = None
    message: str
    acknowledged_at: str
    flight_controller_ack: dict[str, Any] | None = None

@dataclass(frozen=True, slots=True, kw_only=True)
class AgentHeartbeat(ContractModel):
    schema_name: ClassVar[str] = "AgentHeartbeat"
    agent_version: str
    agent_status: AgentStatus
    active_mission_id: str | None = None
    modules: dict[str, Any]

@dataclass(frozen=True, slots=True, kw_only=True)
class MissionEventPayload(ContractModel):
    schema_name: ClassVar[str] = "MissionEventPayload"
    event_id: str
    sequence: int
    event_type: str
    from_state: str | None = None
    to_state: str | None = None
    reason: str | None = None
    occurred_at: str
    is_simulated: bool | None = None

@dataclass(frozen=True, slots=True, kw_only=True)
class HealthPayload(ContractModel):
    schema_name: ClassVar[str] = "HealthPayload"
    modules: dict[str, Any]
    is_simulated: bool

__all__ = [
    "CONTRACT_SHA256",
    "RoleCode",
    "OrderStatus",
    "MissionStatus",
    "CommandStatus",
    "DroneStatus",
    "AgentStatus",
    "MediaStreamStatus",
    "MissionSummary",
    "MissionEvent",
    "VisionStatusPayload",
    "TelemetryPayload",
    "MessageEnvelope",
    "MissionCommand",
    "CommandAck",
    "AgentHeartbeat",
    "MissionEventPayload",
    "HealthPayload",
    "SCHEMAS",
    "STATE_MACHINES",
    "MQTT_CONTRACT_SHA256",
    "STATE_CONTRACT_SHA256",
    "MQTT_TOPICS",
    "MQTT_SCHEMA_VERSION",
]
