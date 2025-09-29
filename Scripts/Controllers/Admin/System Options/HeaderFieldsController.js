lssMvcApp.controllerProvider.register("HeaderFieldsCtrl", ['$scope', 'commonLssService', '$http', function ($scope, commonLssService, $http) {
    updateTokens();
    $scope.$on("fieldSettingsLoaded", function (e, labels) {
    var Env = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    var preventAction = false;

    $scope.HeaderFieldGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Header Fields Grid Export', 'HeaderFieldGrid'));

    $scope.Labels = commonLssService.getCurrentLabels();


    //Set Datasource for the Grid 
    $scope.HeaderFieldGrid = new kendo.data.DataSource({
        change: function (e) {
            var ds = $("#HeaderFieldGrid").data('kendoGrid').dataSource;

            if (e.action == "itemchange") {
                var dataItem = ds.getByUid(e.items[0].uid);
                DocumentationID = dataItem.DocumentationID;
                // ds.transport.update(dataItem); 
            }
        },
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return {
                        models: kendo.stringify(options.models)
                    };
                }
            },

            read: function (options) {
                $.ajax({
                    url: getHeaderFieldsDataAPI,
                    dataType: "json",
                    data: {
                        iEnvId: Env,
                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                        options.success(result);
                        $scope.objData = result;

                    },
                    error: function (result) {
                    }
                });
            },

            create: function (options) {
                preventAction = false;
                if (validations(options) && CheckDuplicateFields(options)) {
                    var oFieldID = options.data.FieldID;
                    var oFieldLabel = options.data.FieldLabel.trim();
                    var oFieldKey = options.data.FieldKey.toUpperCase().trim();
                    var oFieldDataType = options.data.FieldDataType;
                    var oFieldLength = options.data.FieldLength;
                    var oFieldSeqNo = options.data.FieldSequenceNo;
                    var oFieldValReq = options.data.FieldValidationReq;

                    $.ajax({
                        url: InsertHeaderFieldAPI,
                        data: {
                            Envid: Env,
                            //FieldID: oFieldID,
                            FieldLabel: oFieldLabel,
                            FieldKey: oFieldKey,
                            FieldDataType: oFieldDataType,
                            FieldLength: oFieldLength,
                            FieldSeqNo: oFieldSeqNo,
                            FieldValReq: oFieldValReq

                        },
                        success: function (result) {
                            options.success(result);
                            //bootbox.dialog({ message: "Results Inserted", title: "Success" });
                            $scope.RefreshGrid();

                        },
                        error: function (result) {
                            result;
                        }
                    });
                }
            },

            update: function (options) {
                preventAction = false;
                if (validations(options) && CheckDuplicateFields(options)) {
                    var oFieldID = options.data.FieldID;
                    var oFieldLabel = options.data.FieldLabel.trim();
                    var oFieldKey = options.data.FieldKey.toUpperCase().trim();
                    var oFieldDataType = options.data.FieldDataType;
                    var oFieldLength = options.data.FieldLength;
                    var oFieldSeqNo = options.data.FieldSequenceNo;
                    var oFieldValReq = options.data.FieldValidationReq;

                    $.ajax({
                        url: UpdateHeaderFieldAPI,
                        data: {
                            Envid: Env,
                            FieldID: oFieldID,
                            FieldLabel: oFieldLabel,
                            FieldKey: oFieldKey,
                            FieldDataType: oFieldDataType,
                            FieldLength: oFieldLength,
                            FieldSeqNo: oFieldSeqNo,
                            FieldValReq: oFieldValReq

                        },
                        success: function (result) {
                            options.success(result);
                            //bootbox.dialog({ message: "Record Updated", title: "Success" });
                            $scope.RefreshGrid();

                        },
                        error: function (result) {
                            result;
                        }
                    });
                }
            }

        },

        schema: {
            model: {
                id: "FieldID",
                fields: {
                    FieldID: {
                        nullable: false,
                    },
                    FieldLabel: {
                        nullable: false,
                        validation: { required: true, maxlength: 100 }
                    },
                    FieldKey: {
                        nullable: false,
                        editable: true,
                        validation: { required: true, maxlength: 20 }
                    },
                    FieldDataType: {
                        nullable: false,
                        editable: true,
                        defaultValue: 'VARCHAR'
                    },
                    FieldLength: {
                        nullable: false,
                        editable: true,
                        validation: { required: true },
                        type: "number"
                    },
                    FieldSequenceNo: {
                        nullable: false,
                        editable: true,
                        validation: { required: true },
                        type: "number"
                    },
                    FieldValidationReq: {
                        nullable: false,
                        editable: true,
                        defaultValue: 'Y'
                    }
                }
            }
        },

        pageSize: $scope.HeaderFieldGridOptions.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation

            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    // Set Grid Column properties
    $scope.HeaderFieldGridOptions.columns = [
                                     
                                     { field: "FieldID", title: $scope.Labels.LabelFieldID, hidden: true, menu: false },
                                     { field: "FieldLabel", title: $scope.Labels.LabelFieldLabel, width: "15%" },
                                     { field: "FieldKey", title: $scope.Labels.LabelFieldKey, template: '#=FieldKey.toUpperCase()#', width: "15%" },
                                     { field: "FieldDataType", title: $scope.Labels.LabelFieldDataType, editor: DataTypeDropDownEditor, template: '#=FieldDataType#', width: "13%" },
                                     { field: "FieldLength",
                                         attributes: { "class": "textalignright" } , title: $scope.Labels.LabelFieldLength, editor: editFieldLength, template: '#=FieldLength#', width: "11%" },
                                     { field: "FieldSequenceNo",
                                         attributes: { "class": "textalignright" } , title: $scope.Labels.LabelFieldSequenceNo, editor: editFieldSequenceNo, template: '#=FieldSequenceNo#', width: "17%" },
                                     { field: "FieldValidationReq", title: $scope.Labels.LabelFieldValidationReq, editor: FieldValDropDownEditor, template: '#=FieldValidationReq#', width: "19%" },
                                     { command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { name: "Delete", text: "", imageClass: "k-icon k-delete", click: deleteItem }], width: "10%" },
    ];


    // Delete a row
    function deleteItem(e) {
        if (e)
            e.preventDefault();

        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: $scope.Labels.DeleteAlertMessage,
            title: $scope.Labels.LabelAlert,
            buttons: {
                Yes: {
                    label: $scope.Labels.LabelYes,
                    callback: function () {

                        var oFieldID = dataItem.FieldID;
                        $.ajax({
                            url: DeleteHeaderFieldAPI,
                            data: {
                                EnvId: Env,
                                FieldID: oFieldID

                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                $scope.RefreshGrid();
                            },
                            error: function (result) {
                                result;
                            }
                        });
                    }
                },
                No: {
                    label: $scope.Labels.LabelNo,
                    callback: function () {

                    }
                }
            }
        });

    }

    // Set Grid Properties
    $scope.HeaderFieldGridOptions.dataSource = $scope.HeaderFieldGrid;
    $scope.HeaderFieldGridOptions.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.HeaderFieldGridOptions.autoBind = true;
    $scope.HeaderFieldGridOptions.editable = { mode: 'inline', confirmation: false };
    $scope.HeaderFieldGridOptions.edit = function (e) {
        preventAction = true;
    };

    $scope.HeaderFieldGridOptions.saveChanges = function () {
        preventAction = false;
    };
    $scope.HeaderFieldGridOptions.cancel = function () {
        preventAction = false;
    };
    $scope.HeaderFieldGridOptions.dataBound = function () {
        commonLssService.CheckGrid('LSS Header Fields Grid Export', 'HeaderFieldGrid');
        preventAction = false;
    };


    function editFieldLength(container, options) {
        $('<input  class="k-textbox"  type="Text" maxlength="4"  ng-key-pressed="Numeric" name="' + options.field + '"/>')
        .appendTo(container);
    }

    function editFieldSequenceNo(container, options) {
        $('<input  class="k-textbox"  type="Text" maxlength="4"  ng-key-pressed="Numeric" name="' + options.field + '"/>')
        .appendTo(container);
    }

    // Define data Source for Validate Request dropdown
    var ValReqData = [{ ValdDataTxt: 'Yes', ValdDataVal: 'Y' },
                 { ValdDataTxt: 'No', ValdDataVal: 'N' }]

    // Bind/Create Validate Request Dropdown in Edit Mode
    function FieldValDropDownEditor(container, options) {
        var fieldVal = options.model.FieldValidationReq;
        $('<input id="FieldValddl" required name="' + options.field + '"/>')
            .appendTo(container)
            .kendoDropDownList({
                dataTextField: "ValdDataTxt",
                dataValueField: "ValdDataVal",
                autoBind: true,
                dataSource: ValReqData,
                dataBound: function (e) {
                    setTimeout(function () {
                        $('#FieldValddl').data('kendoDropDownList').select(function (dataItem) {
                            return dataItem.ValdDataVal === fieldVal;
                        });
                        if ($('#FieldValddl').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                            $('#FieldValddl').data('kendoDropDownList').select(0);
                        }
                    });
                }
            });
    }

    // Define data Source for Data Type dropdown
    var DataTypeData = [{ DataTypeTxt: 'VARCHAR', DataTypeVal: 'VARCHAR' },
                        { DataTypeTxt: 'INTEGER', DataTypeVal: 'INTEGER' },
                        { DataTypeTxt: 'DECIMAL', DataTypeVal: 'DECIMAL' },
                        { DataTypeTxt: 'DATETIME', DataTypeVal: 'DATETIME' }, ]

    // Bind/Create Data Type Dropdown in Edit Mode
    function DataTypeDropDownEditor(container, options) {
        var dataType = options.model.FieldDataType;
        $('<input id="DataTypeddl" required name="' + options.field + '"/>')
            .appendTo(container)
            .kendoDropDownList({
                dataTextField: "DataTypeTxt",
                dataValueField: "DataTypeVal",
                autoBind: true,
                dataSource: DataTypeData,
                dataBound: function (e) {
                    setTimeout(function () {
                        $('#DataTypeddl').data('kendoDropDownList').select(function (dataItem) {
                            return dataItem.DataTypeVal === dataType;
                        });
                        if ($('#DataTypeddl').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                            $('#DataTypeddl').data('kendoDropDownList').select(0);
                        }
                    });
                }
            });
    }

    // Refresh the grid on Addition/ deletion of any record
    $scope.RefreshGrid = function () {
        var grid = $("#HeaderFieldGrid").data("kendoGrid");
        grid.dataSource.read();
    }

    // Check for blank space values for Field Label and Field key values
    function validations(options) {

        var strMessage = $scope.Labels.BlankFieldMessage + "<br>";
        var returnValue = true;

        if (options.data.FieldLabel.trim() === "") {
            strMessage = strMessage + " " + "\u2022" + $scope.Labels.FieldLabelBlankMessage + "<br>"
            returnValue = false;
        }

        if (options.data.FieldKey.trim() === "") {
            strMessage = strMessage + " " + "\u2022" + $scope.Labels.FieldKeyBlankMessage + "<br>"
            returnValue = false;
        }


        if (returnValue === false)
            bootbox.alert({ message: strMessage, title: $scope.Labels.LabelAlert })

        return returnValue;
    }

    // Check for Unique key for Field Sequence and Field Key
    function CheckDuplicateFields(options) {
        var oFeildKey = options.data.FieldKey;
        var oFieldSeqNo = options.data.FieldSequenceNo;
        var SeqDupCnt = 0;
        var KeyDupCnt = 0;


        // Calculate no of times a field key/Seq is repeated
        angular.forEach($scope.objData, function (value, key) {
            if (options.data.FieldID != value.FieldID) {
                if (value.FieldKey.toUpperCase() == oFeildKey.toUpperCase()) {
                    KeyDupCnt = KeyDupCnt + 1;
                }

                if (value.FieldSequenceNo == oFieldSeqNo) {
                    SeqDupCnt = SeqDupCnt + 1;
                }
            }

        });


        if (KeyDupCnt == 1 && SeqDupCnt == 1) {
            bootbox.alert({ message: $scope.Labels.DupFieldKeySeqNumbMessage, title: $scope.Labels.LabelAlert });
            return false;
        }
        else if (SeqDupCnt == 1 && KeyDupCnt == 0) {
            bootbox.alert({ message: $scope.Labels.DupSeqNumbMessage, title: $scope.Labels.LabelAlert });
            return false;
        }
        else if (SeqDupCnt == 0 && KeyDupCnt == 1) {
            bootbox.alert({ message: $scope.Labels.DupFieldKeyMessage, title: $scope.Labels.LabelAlert });
            return false;
        }
        else {
            return true;
        }

    }
    });
}]);