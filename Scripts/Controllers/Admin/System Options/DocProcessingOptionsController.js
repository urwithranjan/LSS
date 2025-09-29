lssMvcApp.controllerProvider.register("DocProcessingOptCtrl", ['$scope', 'commonLssService', '$http', function ($scope, commonLssService, $http) {
    updateTokens();
    $scope.$on("fieldSettingsLoaded", function (e, labels) {
    var Env = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    $scope.Labels = commonLssService.getCurrentLabels();
    var preventAction = false;
    $scope.DocProcGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Documentation Processing Options Grid Export', 'DocProcGrid'));

    //Set Datasource for the Grid 
    $scope.LoadDocProcGrid = new kendo.data.DataSource({
        change: function (e) {
            var ds = $("#DocProcGrid").data('kendoGrid').dataSource;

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
                    url: getDocProcessingOptionsAPI,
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
                if (validations(options) && CheckDuplicateValues(options, 'I')) {
                    var oDocumentationID = options.data.DocumentationID;
                    var oPositionNo = options.data.PositionNo;
                    var oDivisionID = options.data.DivisionID;
                    var oScreenTitle = options.data.ScreenTitle.trim();
                    var oDocumentationTitle = options.data.DocumentationTitle.trim();
                    var oDocFileName = options.data.DocFileName.trim();
                    var oCompTypeCD = options.data.CompTypeCD;
                    var oEmployeeID = EmployeeId;
                    $.ajax({
                        url: InsertDocOptionsAPI,
                        data: {
                            iEnvId: Env,
                            //DocumentationID: oDocumentationID,
                            PositionNo: oPositionNo,
                            DivisionID: oDivisionID,
                            ScreenTitle: oScreenTitle,
                            DocumentationTitle: oDocumentationTitle,
                            DocFileName: oDocFileName,
                            CompTypeCD: oCompTypeCD,
                            sEmployeeID: oEmployeeID
                        },
                        success: function (result) {
                            options.success(result);
                            //bootbox.dialog({ message: "Data has been saved successfully", title: "Success" });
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
                if (validations(options) && CheckDuplicateValues(options,'U')) {
                    var oDocumentationID = options.data.DocumentationID;
                    var oPositionNo = options.data.PositionNo;
                    var oDivisionID = options.data.DivisionID;
                    var oScreenTitle = options.data.ScreenTitle.trim();
                    var oDocumentationTitle = options.data.DocumentationTitle.trim();
                    var oDocFileName = options.data.DocFileName.trim();
                    var oCompTypeCD = options.data.CompTypeCD;
                    var oEmployeeID = EmployeeId;

                    $.ajax({
                        url: UpdateDocOptionsAPI,
                        data: {
                            iEnvId: Env,
                            DocumentationID: oDocumentationID,
                            PositionNo: oPositionNo,
                            DivisionID: oDivisionID,
                            ScreenTitle: oScreenTitle,
                            DocumentationTitle: oDocumentationTitle,
                            DocFileName: oDocFileName,
                            CompTypeCD: oCompTypeCD,
                            sEmployeeID: oEmployeeID

                        },
                        success: function (result) {
                            options.success(result);
                            //bootbox.dialog({ message: "Data has been saved successfully", title: "Success" });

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
                id: "DocumentationID",
                fields: {
                    DocumentationID: {
                        nullable: false,
                    },
                    PositionNo: {
                        nullable: false,
                        validation: { required: true },
                        type: 'number'
                    },
                    DivisionID: {
                        nullable: false,
                        editable: true,
                        defaultValue: 0
                    },
                    ScreenTitle: {
                        nullable: false,
                        editable: true,
                        validation: { required: true }
                    },
                    DocumentationTitle: {
                        nullable: false,
                        editable: true,
                        validation: { required: true }
                    },
                    DocFileName: {
                        nullable: false,
                        editable: true,
                        validation: { required: true }
                    },
                    LastUpdatedBy: {
                        nullable: false,
                        editable: true
                    },
                    LastUpdatedDTM: {
                        nullable: false,
                        editable: true
                    },
                    CompTypeCD: {
                        nullable: false,
                        editable: true,
                        defaultValue: 'D'
                    }
                }
            }
        },

        pageSize: $scope.DocProcGridOptions.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation
            if (preventAction) {
                e.preventDefault();
            }
        }
    });


    // Set Grid Column properties
    $scope.DocProcGridOptions.columns = [
        //{ command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { name: "Delete", text: "", imageClass: "k-icon k-delete", click: deleteItem }], width: "10%" },
        { template: "<button kendo-button ng-click='viewPermissions(#=DocumentationID#)' id='viewPermissionsID' class='k-button' ng-cloak title=" + $scope.Labels.LabelViewPermission + "><i class='mdicolor1 mdi mdi-account-key mdi-18px'></i></button>", width: "13%" },
        { field: "DocumentationID", title: $scope.Labels.LabelDocumentationID, hidden: true, menu: false },
        { field: "CompTypeCD", title: $scope.Labels.LabelType, editor: typeDropDownEditor, template: "#=CompTypeCD#", width: "10%" },
        { field: "PositionNo",attributes: { "class": "textalignright" }, title: $scope.Labels.LabelPosition, editor: editPositionNo, template: '#=PositionNo#', width: "9%" },
        { field: "DivisionID", attributes: { "class": "textalignright" },title: $scope.Labels.LabelDivision, editor: divisionDropDownEditor, template: '#=DivisionID#', width: "13%" },
        { field: "ScreenTitle", title: $scope.Labels.LabelScreenTitle, width: "15%" },
        { field: "DocumentationTitle", title: $scope.Labels.LabelDocumentationTitle, width: "15%" },
        { field: "DocFileName", title: $scope.Labels.LabelDocFileName, width: "15%" },
    { command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { name: "Delete", text: "", imageClass: "k-icon k-delete", click: deleteItem }], width: "10%" },
    ];

    $scope.DocProcGridOptions.edit = function (e) {
        if (e.model.isNew() == true) {
            e.container.find(" button[id='viewPermissionsID']").attr('style', 'display:none');
        }
        else {
            $scope.compTypeCD = e.model.CompTypeCD;
            $scope.divisionID = e.model.DivisionID;
        }
        preventAction = true;
    }
    // Delete a row
    $scope.DocProcGridOptions.cancel = function (e) {
        preventAction = false;
    }
    $scope.DocProcGridOptions.dataBound = function (e) {
        commonLssService.CheckGrid('LSS Documentation Processing Options Grid Export', 'DocProcGrid');
        preventAction = false;
    }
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

                        var oDocumentationID = dataItem.DocumentationID;
                        $.ajax({
                            url: DeleteDocOptionsAPI,
                            data: {
                                iEnvId: Env,
                                DocumentationID: oDocumentationID

                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                var grid = $("#DocProcGrid").data("kendoGrid");
                                grid.dataSource.read();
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
    $scope.DocProcGridOptions.dataSource = $scope.LoadDocProcGrid;
    $scope.DocProcGridOptions.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.DocProcGridOptions.autoBind = true;
    $scope.DocProcGridOptions.editable = { mode: 'inline' };

    // Bind position Number
    function editPositionNo(container, options) {
        $('<input  class="k-textbox"  type="Text" maxlength="4"  ng-key-pressed="Numeric" name="' + options.field + '"/>')
        .appendTo(container);
    }

    // Bind/Create Division Dropdown in Edit Mode
    function divisionDropDownEditor(container, options) {
        ddlDivId = options.model.DivisionID;
        $('<input id="Divisionddl" required  name="' + options.field + '"/>')
            .appendTo(container)
            .kendoDropDownList({
                autoBind: true,
                dataTextField: "Division",
                dataValueField: "DivisionID",
                serverFiltering: true,
                dataSource: {
                    transport: {
                        read: {
                            url: getLetterFormatDivisionDataAPI,
                            data: {
                                Envid: Env,
                                Empid: EmployeeId
                            }

                        }
                    },
                    requestEnd: function (e) {
                        e.response.unshift({ Division: "All", DivisionID: "0" });
                    }
                },
                dataBound: function (e) {
                    setTimeout(function () {
                        $('#Divisionddl').data('kendoDropDownList').select(function (dataItem) {
                            return dataItem.DivisionID === $scope.divisionID;
                        });
                        if ($('#Divisionddl').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                            $('#Divisionddl').data('kendoDropDownList').select(0);
                        }
                    });
                }
            });
    }

    // Define data Source for Company Type dropdown
    var CompTypeData = [{ CompTypeCD: 'B', CompTypeCDName: 'Both' },
                 { CompTypeCD: 'D', CompTypeCDName: 'Division' },
                { CompTypeCD: 'L', CompTypeCDName: 'Law Firm' }]

    // Bind/Create Company Type Dropdown in Edit Mode
    function typeDropDownEditor(container, options) {
        $('<input id="CompTypeCDddl" required name="' + options.field + '"/>')
            .appendTo(container)
            .kendoDropDownList({
                dataTextField: "CompTypeCDName",
                dataValueField: "CompTypeCD",
                autoBind: true,
                dataSource: CompTypeData,
                dataBound: function (e) {
                    setTimeout(function () {
                        $('#CompTypeCDddl').data('kendoDropDownList').select(function (dataItem) {
                            return dataItem.CompTypeCD === $scope.compTypeCD;
                        });
                        if ($('#CompTypeCDddl').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                            $('#CompTypeCDddl').data('kendoDropDownList').select(0);
                        }
                    });
                }
            });
    }

    // Refresh the grid on Addition/ deletion of any record
    $scope.RefreshGrid = function () {
        var grid = $("#DocProcGrid").data("kendoGrid");
        grid.dataSource.read();
    }

    // Check for blank space values for column values
    function validations(options) {

        var strMessage = $scope.Labels.BlankFieldMessage + "<br>";
        var returnValue = true;

        if (options.data.DocFileName.trim() === "") {
            strMessage = strMessage + " " + "\u2022" + $scope.Labels.DocFileNameBlankMessage + "<br>"
            returnValue = false;
        }

        if (options.data.DocumentationTitle.trim() === "") {
            strMessage = strMessage + " " + "\u2022" + $scope.Labels.DocTitleBlankMessage + "<br>"
            returnValue = false;
        }

        if (options.data.ScreenTitle.trim() === "") {
            strMessage = strMessage + " " + "\u2022" + $scope.Labels.ScreenTitleBlankMessage + "<br>"
            returnValue = false;
        }


        if (returnValue === false)
           // bootbox.alert({ message: strMessage, title: $scope.Labels.LabelAlert })
        showLssNotification('', strMessage, 'warning');
        return returnValue;
    }

    function CheckDuplicateValues(options, mode) {
        var returnValue = true;
        var dupRecCnt = 0;
        var dupRecCnt1 = 0;
        var TypeDoc;

        // Calculate no of times data is repeated
        angular.forEach($scope.objData, function (value, key) {

            var NewRow = options.data.CompTypeCD + ';' + options.data.PositionNo + ',' + options.data.DivisionID + ',' + options.data.ScreenTitle + ',' + options.data.DocumentationTitle + ',' + options.data.DocFileName;
            var CurrentRow = value.CompTypeCD + ';' + value.PositionNo + ',' + value.DivisionID + ',' + value.ScreenTitle + ',' + value.DocumentationTitle + ',' + value.DocFileName;
            if (NewRow == CurrentRow && (options.data.DocumentationID != value.DocumentationID)) {
                dupRecCnt = dupRecCnt + 1;
            }
            if (NewRow.substring(NewRow.indexOf(';')) == CurrentRow.substring(NewRow.indexOf(';')) && (options.data.DocumentationID != value.DocumentationID)) {
                dupRecCnt1 = dupRecCnt1 + 1;
                TypeDoc = value.CompTypeCD;
            }
        });

        if (dupRecCnt > 0 ) {
            //bootbox.alert({
            //    message: $scope.Labels.DupRecordMessage, title: $scope.Labels.LabelAlert
            //});
            showLssNotification('', $scope.Labels.DupRecordMessage, 'warning');
            return false;
        }

        if (dupRecCnt1 >= 1) {

            if (dupRecCnt1 == 1 ) {
                if (TypeDoc == 'L' && options.data.CompTypeCD == 'B') {
                    //bootbox.alert({
                    //    message: $scope.Labels.OneTypeLMessage, title: $scope.Labels.LabelAlert
                    //});
                    showLssNotification('', $scope.Labels.OneTypeLMessage, 'warning');
                    returnValue = false;
                }
                else if (TypeDoc == 'D' && options.data.CompTypeCD == 'B') {
                    //bootbox.alert({
                    //    message: $scope.Labels.OneTypeDMessage, title: $scope.Labels.LabelAlert
                    //});
                    showLssNotification('', $scope.Labels.OneTypeDMessage, 'warning');
                    returnValue = false;
                }
                else if (TypeDoc == 'B' && (options.data.CompTypeCD == 'D' ||  options.data.CompTypeCD == 'L')) {
                    //bootbox.alert({
                    //    message: $scope.Labels.TypeBMessage, title: $scope.Labels.LabelAlert
                    //});
                    showLssNotification('', $scope.Labels.TypeBMessage, 'warning');
                    returnValue = false;
                }
                else {
                    returnValue = true;
                }
            }

            if (dupRecCnt1 == 2 && options.data.CompTypeCD == 'B'){
            //    bootbox.alert({
            //        message: $scope.Labels.DupRecordBMessage, title: $scope.Labels.LabelAlert
                //});
                 showLssNotification('', $scope.Labels.DupRecordBMessage, 'warning');
                returnValue = false;
            }
        }


        return returnValue;

    }

    //Open View permissions 
    $scope.viewPermissions = function (DocId) {
        if (!(typeof(DocId) === 'undefined')) {
            commonLssService.LetterPanelId = 'DocPermissions';
            commonLssService.SysName = "User Group Access";
            commonLssService.setLetterFormatState({ LetterTypeLobId: DocId, _envid: Env });
            // $state.go("ViewPara", { LetterTypeLobId: LetterTypeLobId, _envid: _envid });
        }
    }
    });
}]);