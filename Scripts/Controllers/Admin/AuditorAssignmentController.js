
lssMvcApp.controllerProvider.register("AuditorAssignmentCtrl", ['$scope', 'commonLssService', '$http', '$state', '$timeout', function ($scope, commonLssService, $http, $state, $timeout) {
    updateTokens();
    commonLssService.setTitle("Auditor Assignment");
    var preventAction = false;
    var data;
    var length;
    var Env = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    $scope.Labels = commonLssService.getCurrentLabels();

    $scope.AuditorAssignmentGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Auditor Assignment Grid Export', 'AuditorAssignmentGrid'));
    $scope.AuditorAssignmentData = [];

    //Set Datasource for the Grid 
    $scope.LoadAuditorAssignmentGrid = new kendo.data.DataSource({
        transport: {
            read: function (options) {
                $.ajax({
                    url: getAllAssignAuditorRowsAPI,
                    dataType: "json",
                    data: {
                        iEnvId: Env,
                    },
                    async: true,
                    cache: false,
                    success: function (result) {
                        $scope.getdivisionData();
                        setTimeout(function () {
                            options.success(result);
                        }, 2300);

                    },
                    error: function (result) {
                        alert(result);
                    }
                });
            },
          
      create: function (options) {
                preventAction = false;
                var DivisionID = $("#DivisionName").data("kendoDropDownList").value();
                var FirmID = $("#FirmName").data("kendoDropDownList").value();
                var LawFirmOfficeID = $("#LawFirmOffice").data("kendoDropDownList").value();
                var AuditorID = $("#Auditor").data("kendoDropDownList").value();
                var MatterID = options.data.MatterID
                if (!IsAuditorSelected(AuditorID)) {
                 if (!IsDuplicate(DivisionID, FirmID, LawFirmOfficeID, AuditorID, MatterID,-1)) {
                        $.ajax({
                            url: updateAuditorAssignmentInformationAPI,
                            dataType: "json",
                            data: {

                                iEnvId: Env,
                                assignId: "-1",
                                divisionID: DivisionID,
                                lfOfficeState: LawFirmOfficeID,
                                auditor: AuditorID,
                                firmID: FirmID,
                                rowIndex: 0,
                                skeys: "-1",
                                sEmployeeID: EmployeeId,
                                sAction: "I",
                                matterID: MatterID
                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                var grid = $("#AuditorAssignmentGrid").data("kendoGrid");
                                grid.dataSource.read();
                            },
                            error: function (result) {
                                alert(result);
                            }
                        });
                    }
                }
      },
      update: function (options) {
                preventAction = false;
                var DivisionID = $("#DivisionName").data("kendoDropDownList").value();
                var FirmID = $("#FirmName").data("kendoDropDownList").value();
                var LawFirmOfficeID = $("#LawFirmOffice").data("kendoDropDownList").value();
                var AuditorID = $("#Auditor").data("kendoDropDownList").value();
                var MatterID = options.data.MatterID;              
       var AssignID = options.data.AssignID;
             if (!IsAuditorSelected(AuditorID)) {
                    if (!IsDuplicate(DivisionID, FirmID, LawFirmOfficeID, AuditorID, MatterID, AssignID)) {
                        $.ajax({

                            url: updateAuditorAssignmentInformationAPI,
                            dataType: "json",
                            data: {
                                iEnvId: Env,
                                assignId: AssignID,
                                divisionID: DivisionID,
                                lfOfficeState: LawFirmOfficeID,
                                auditor: AuditorID,
                                firmID: FirmID,
                                rowIndex: 0,
                                skeys: options.data.AssignID,
                                sEmployeeID: EmployeeId,
                                sAction: "U",
                                matterID: MatterID
                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                var grid = $("#AuditorAssignmentGrid").data("kendoGrid");
                                grid.dataSource.read();
                            },
                            error: function (result) {
                                alert(result);
                            }
                        });
                    }
                }
            },
        },
        pageSize: $scope.AuditorAssignmentGridOptions.pageable.pageSize,
        schema: {
            model: {
                id: "AssignID",
                fields: {
                    AssignID:
                            {
                                editable: false,
                                nullable: false
                            },
                    MatterID:
                    {
                                validation: {
                                required: { message: "Matter Id is Required" },
                                min: 0
                        },
                        type: "string",
                        editable: true,
                        nullable: false,
                        defaultValue: 0
                    },
                    DivisionName:
                          {
                              validation: { required: true },
                              editable: true,
                              nullable: false,
                              defaultValue: { DivisionID: -1, DivisionName: "ALL" }
                          },
                    FirmName:
                          {
                              validation: { required: true },
                              editable: true,
                              nullable: false,
                              defaultValue: { FirmID: -1, FirmName: "ALL" }
                          },
                    LawFirmOffice:
                          {
                              validation: { required: true },
                              editable: true,
                              nullable: false,
                              defaultValue: { LawFirmOfficeStateID: -1, LawFirmOffice: "ALL" }
                          },
                    Auditor:
                          {
                              validation: { required: true },
                              editable: true,
                              nullable: false,
                              defaultValue: { AuditorId: -1, Auditor: "No Selection" }
                          },
                }
            }
        },
        requestStart: function (e) { //prevent grid navigation

            if (preventAction) {
                e.preventDefault();
            }
        }
    });


 //$scope.AuditorAssignmentGridOptions.toolbar = [{ name: "create", text: "",}];
    // Set Grid Column properties
 $scope.AuditorAssignmentGridOptions.columns = [
                                     { field: "DivisionName.DivisionName", title: $scope.Labels.Division, editor: DivisionNameDropDownEditor, template: "#=DivisionName.DivisionName#" },
                                     { field: "FirmName.FirmName", title: $scope.Labels.LawFirm, editor: FirmNameDropDownEditor, template: "#=FirmName.FirmName#" },
                                     { field: "LawFirmOffice.LawFirmOffice", title: $scope.Labels.LFOffice, editor: LawFirmOfficeDropDownEditor, template: "#=LawFirmOffice.LawFirmOffice#" },
                                     //   { field: "MatterID", title: "Matter ID", editor: MatterIDEditor},
                                     { field: "MatterID", title: "MatterID", editor: MatterIDEditor, template: "#=MatterID#"},// LSS-12875 Validation for matter,LSS-14081 Changes
                                     { field: "Auditor.Auditor", title: $scope.Labels.Auditor, editor: AuditorDropDownEditor, template: "#=Auditor.Auditor#" },
                                     { field: "AssignID", title: "AssignID", hidden: true, attributes: {"class": "textalignright"}, headerAttributes: {"class": "textalignright"}},
                                     { command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { name: "Delete", text: "", imageClass: "k-icon k-delete", click: deleteItem }], },

 ];

 // LSS-14081 Starts
 function MatterIDEditor(container, options) {
  $('<input id="' + options.field + '" data-bind="value:' + options.field + '"/>')
   .appendTo(container)
   .kendoNumericTextBox({
    format: "#",
    min: 0,
    decimals: 0,
    spinners: true
   });
 };
 // LSS-14081 Ends
    var DivisionSearch = [{ DivisionID: -1, DivisionName: "ALL" }]
    var LawFirmStatusSearch = [{ FirmID: -1, FirmName: "ALL" }]
    var LawFirmStateSearch = [{ LawFirmOfficeStateID: -1, LawFirmOffice: "ALL" }]
    var AuditorSearch = [{ AuditorId: -1, Auditor: "No Selection" }]
        
    $scope.getdivisionData = function () {
        $http({
            method: 'GET',

            url: getPageDropDownDataListAPI,
            params: {
                iEnvId: Env,
                iEmpId: EmployeeId
            }

        }).success(function (data) {

            $scope.DivisionDropDown = angular.toJson(data.Table);
            $scope.DivisionDropDown = JSON.parse($scope.DivisionDropDown);
            DivisionSearch = []; // LSS-11885,LSS-11884 Drop down list was duplicate when everytime new record added
            DivisionSearch = [{ DivisionID: -1, DivisionName: "ALL" }]
            angular.forEach($scope.DivisionDropDown, function (Pagevalue, Pagekey) {
                DivisionSearch.push({
                    DivisionID: Pagevalue.DIVISION_ID,
                    DivisionName: Pagevalue.DIVISION_NAME
                });

            });

            $scope.LawFirmDropDown = angular.toJson(data.Table1);
            $scope.LawFirmDropDown = JSON.parse($scope.LawFirmDropDown);
            LawFirmStatusSearch = []; // LSS-11885,LSS-11884 Drop down list was duplicate when everytime new record added
            LawFirmStatusSearch = [{ FirmID: -1, FirmName: "ALL" }]
            angular.forEach($scope.LawFirmDropDown, function (Pagevalue, Pagekey) {
                LawFirmStatusSearch.push({
                    FirmID: Pagevalue.firm_id,
                    FirmName: Pagevalue.firm_name
                });

            });

            $scope.LawFirmStateDropDown = angular.toJson(data.Table2);
            $scope.LawFirmStateDropDown = JSON.parse($scope.LawFirmStateDropDown);
            LawFirmStateSearch = []; // LSS-11885,LSS-11884 Drop down list was duplicate when everytime new record added
            LawFirmStateSearch = [{ LawFirmOfficeStateID: -1, LawFirmOffice: "ALL" }]
            angular.forEach($scope.LawFirmStateDropDown, function (Pagevalue, Pagekey) {
                LawFirmStateSearch.push({
                    LawFirmOfficeStateID: Pagevalue.LF_OFFICE_STATE,
                    LawFirmOffice: Pagevalue.LFOffice
                });

            });

            $scope.AuditorDropDown = angular.toJson(data.Table3);
            $scope.AuditorDropDown = JSON.parse($scope.AuditorDropDown);
            AuditorSearch = []; // LSS-11885,LSS-11884 Drop down list was duplicate when everytime new record added
            AuditorSearch = [{ AuditorId: -1, Auditor: "No Selection" }]
            angular.forEach($scope.AuditorDropDown, function (Pagevalue, Pagekey) {
                AuditorSearch.push({
                    AuditorId: Pagevalue.auditor_id,
                    Auditor: Pagevalue.auditor
                });

            });
        }).error(function (data) {

        });


    }

    function DivisionNameDropDownEditor(container, options) {

        $('<input id="DivisionName" name="' + options.field + '"/>')
                .appendTo(container)
                .kendoDropDownList({
                    dataTextField: "DivisionName",
                    dataValueField: "DivisionID",
                    autoBind: true,
                    serverFiltering: true,
                    dataSource: DivisionSearch,
                    dataBound: function (e) {
                        setTimeout(function () {
                            $('#DivisionName').data('kendoDropDownList').select(function (dataItem) {
                                return dataItem.DivisionID === parseInt( $scope.divisionIdVal);
                            });
                            if ($('#DivisionName').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                                $('#DivisionName').data('kendoDropDownList').select(0);
                            }
                        });                     
                    }
                })
    }

    function FirmNameDropDownEditor(container, options) {

        $('<input id="FirmName" name="' + options.field + '"/>')
                .appendTo(container)
                .kendoDropDownList({
                    dataTextField: "FirmName",
                    dataValueField: "FirmID",
                    autoBind: true,
                    serverFiltering: true,
                    dataSource: LawFirmStatusSearch,
                    dataBound: function (e) {
                        setTimeout(function () {
                            $('#FirmName').data('kendoDropDownList').select(function (dataItem) {
                                return dataItem.FirmID === parseInt($scope.firmIdVal);
                            });
                            if ($('#FirmName').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                                $('#FirmName').data('kendoDropDownList').select(0);
                            }
                        });
                    }
                })
    }

    function LawFirmOfficeDropDownEditor(container, options) {

        $('<input id="LawFirmOffice" name="' + options.field + '"/>')
                .appendTo(container)
                .kendoDropDownList({
                    dataTextField: "LawFirmOffice",
                    dataValueField: "LawFirmOfficeStateID",
                    autoBind: true,
                    serverFiltering: true,
                    dataSource: LawFirmStateSearch,
                    dataBound: function (e) {
                        setTimeout(function () {
                            $('#LawFirmOffice').data('kendoDropDownList').select(function (dataItem) {
                                return dataItem.LawFirmOfficeStateID === parseInt($scope.lawFirmOfficeStateIDVal);
                            });
                            if ($('#LawFirmOffice').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                                $('#LawFirmOffice').data('kendoDropDownList').select(0);
                            }
                        });
                    }
                })
    }

    function AuditorDropDownEditor(container, options) {
        $('<input id="Auditor" name="' + options.field + '"/>')
                .appendTo(container)
                .kendoDropDownList({
                    dataTextField: "Auditor",
                    dataValueField: "AuditorId",
                    autoBind: true,
                    serverFiltering: true,
                    dataSource: AuditorSearch,
                    dataBound: function (e) {
                        setTimeout(function () {
                            $('#Auditor').data('kendoDropDownList').select(function (dataItem) {
                                return dataItem.AuditorId === parseInt($scope.auditorIdVal);
                            });
                            if ($('#Auditor').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                                $('#Auditor').data('kendoDropDownList').select(0);
                            }
                        });
                    }
                })
    }


    function datalength(kendoEvent) {
        preventAction = false;
        length = kendoEvent.sender.dataSource._data.length;
        data = kendoEvent.sender.dataSource._data;
        commonLssService.CheckGrid('LSS Auditor Assignment Grid Export', 'AuditorAssignmentGrid');
    }

    function IsAuditorSelected(AuditorID) {
        if (AuditorID == -1) {
            bootbox.alert({ message: $scope.Labels.ValidationErrormsg + '<br />' + '<br />' + '\u2022 ' + $scope.Labels.AuditorAlertMsg, title: $scope.Labels.Error });
            preventAction = true;
            return true;
        }
        return false;
    }
    //Check Duplicate Row
    function IsDuplicate(DivisionID, FirmID, LawFirmOfficeID, AuditorID, MatterID,AssignID) {
        for (var i = 1; i < length; i++) {
            if (data[i].AssignID !== AssignID && data[i].DivisionName.DivisionID == DivisionID && data[i].FirmName.FirmID == FirmID && data[i].LawFirmOffice.LawFirmOfficeStateID == LawFirmOfficeID && data[i].MatterID == MatterID) {
                bootbox.alert({
                    message: $scope.Labels.DuplicateAlertMsg,
                    title: $scope.Labels.LabelAlert
                })
                return true;
                break;
            }
        }
        return false;
    }
    //Delete a row
    function deleteItem(e) {

        if (e)
            e.preventDefault();
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: $scope.Labels.DeleteAlertMsg,
            title: $scope.Labels.LabelAlert,
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {
                        $.ajax({
                            url: deleteAuditorAssignmentInformationAPI,
                            dataType: "json",
                            data: {
                                iEnvId: Env,
                                sKeys: dataItem.AssignID
                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                var grid = $("#AuditorAssignmentGrid").data("kendoGrid");
                                grid.dataSource.read();
                            },
                            error: function (result) {

                            }
                        });
                    }
                },
                NO: {
                    label: "No"
                }
            }

        });

    }

    // Set Grid Properties

    $scope.AuditorAssignmentGridOptions.dataSource = $scope.LoadAuditorAssignmentGrid;
    $scope.AuditorAssignmentGridOptions.autoBind = true;
    $scope.AuditorAssignmentGridOptions.editable = { mode: 'inline', confirmation: false };
    $scope.AuditorAssignmentGridOptions.toolbar = [{
        name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1"
    }];
    $scope.AuditorAssignmentGridOptions.edit = function (e) {
        preventAction = true;
        $scope.divisionIdVal = e.model.DivisionName.DivisionID;
        $scope.auditorIdVal = e.model.Auditor.AuditorId;
        $scope.firmIdVal = e.model.FirmName.FirmID;
        $scope.lawFirmOfficeStateIDVal = e.model.LawFirmOffice.LawFirmOfficeStateID;        
    }
    
    $scope.AuditorAssignmentGridOptions.saveChanges = function () {
        preventAction = false;
    };
    $scope.AuditorAssignmentGridOptions.cancel = function () {
        preventAction = false;
    };
    $scope.AuditorAssignmentGridOptions.dataBound = datalength;

}]);