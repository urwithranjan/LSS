lssMvcApp.controllerProvider.register("TrackCodeMaintenanceCtrl", ['$scope', 'commonLssService', '$timeout', '$http', '$route', function ($scope, commonLssService, $timeout, $http, $route) {
    updateTokens();
    commonLssService.setTitle("Track Code Maintenance");

    var preventAction = false;
    $scope.AddPanelDirty = false;
    $scope.boolGridDisplay = false;

    var Env = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    $scope.TrackCode = '';
    $scope.TrackCodeDesc = '';
    $scope.MatterID = '';
    $scope.CaseID = '';
    SetFocus('txtCode', 500, 1);
    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.orderby = 'asc'

    // Define data Source for Status dropdown
    var StatusData = [{ StatusTxt: 'All', StatusVal: 'All' },
                 { StatusTxt: 'Active', StatusVal: 'A' },
                 { StatusTxt: 'Inactive', StatusVal: 'I' }]

    $("#ddlStatus").kendoDropDownList({
        autoWidth: true,
        dataSource: StatusData,
        dataTextField: "StatusTxt",
        dataValueField: "StatusVal",
    });

   
    $scope.TrackCodeGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Track Code Grid Export', 'TrackCodeGrid'));

    //Set Datasource for the Grid 
    $scope.LoadTrackCodeGrid = new kendo.data.DataSource({
        type: "json",

        change: function (e) {
            var ds = $("#TrackCodeGrid").data('kendoGrid').dataSource;

            if (e.action == "itemchange") {
                var dataItem = ds.getByUid(e.items[0].uid);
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
                var oStatus;
                var oMatterID;
                var oCaseID;

                if ($('#ddlStatus').data('kendoDropDownList').value() == 'All')
                    oStatus = '%%';
                else
                    oStatus = $('#ddlStatus').data('kendoDropDownList').value();

                if ($scope.MatterID == '')
                    oMatterID = 0;
                else
                    oMatterID = $scope.MatterID;

                if ($scope.CaseID == '')
                    oCaseID = '0';
                else
                    oCaseID = $scope.CaseID;
                if ($scope.boolGridDisplay) {
                    $.ajax({
                        url: getTrackCodesAPI,
                        dataType: "json",
                        data: {
                            iEnvId: Env,
                            TrackCode: $scope.TrackCode,
                            TrackCodeDesc: $scope.TrackCodeDesc,
                            Status: oStatus,
                            MatterID: oMatterID,
                            CaseID: oCaseID,
                            OrderBy: $scope.orderby
                        },
                        async: true,
                        cache: false,
                        success: function (result) {

                            angular.forEach(result, function (value, key) {
                                if (value.Status == 'A')
                                    value.Status = 'Active';
                                else
                                    value.Status = 'Inactive';
                            });
                            options.success(result);
                        },
                        error: function (result) {

                        }
                    });
                }
                else {
                    options.success('');
                }

            },

        },
        pageSize: $scope.TrackCodeGridOptions.pageable.pageSize,

        schema: {
            model: {
                id: "TrackID",
                fields: {
                    TrackID: {
                        nullable: false,
                        type: "number"
                    },
                    TrackCode: {
                        nullable: false,
                    },
                    MatterID: {
                        nullable: false,
                        type: "number"
                    },
                    CaseID: {
                        nullable: false,
                        type: "number"
                    },
                    TrackCodeDesc: {
                        nullable: false,

                    },
                    Status: {
                        nullable: false,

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

    // Set Grid Column properties
    $scope.TrackCodeGridOptions.columns = [
                                     { field: "TrackID", title: "TrackID", hidden: true, width: "10%",},
                                     { field: "TrackCode", title: $scope.Labels.LabelTrackCode, width: "16%", attributes: { "class": "textalignright" } },
                                     { field: "MatterID",attributes: { "class": "textalignright" } , title: $scope.Labels.LabelMatterID, width: "11%", filterable: { ui: function (element) { element.kendoNumericTextBox({ format: "#" }); } } },
                                     { field: "CaseID", title: $scope.Labels.LabelCaseID, width: "11%", attributes: { "class": "textalignright" } },
                                     { field: "TrackCodeDesc", title: $scope.Labels.LabelDescription, width: "37%" },
                                     { field: "Status", title: $scope.Labels.LabelStatus, width: "12%" },
                                        { command: [{ name: "Edit", text: "", imageClass: "k-icon k-edit", click: editItem }, { text: " ", click: deleteItem ,imageClass:"k-icon k-delete"}], width: "13%" },
                                        
        

    ];

    // Set Grid Properties
    $scope.TrackCodeGridOptions.dataSource = $scope.LoadTrackCodeGrid;

    //$scope.TrackCodeGridOptions.toolbar = [{ name: "create", text: "Add New" }];
    $scope.TrackCodeGridOptions.autoBind = true;
    $scope.TrackCodeGridOptions.editable = { mode: 'inline' };
    $scope.TrackCodeGridOptions.edit = function (e) {
        preventAction = true;

    }

    $scope.TrackCodeGridOptions.saveChanges = function () {
        preventAction = false;
    };
    $scope.TrackCodeGridOptions.cancel = function () {
        preventAction = false;
    };
    $scope.TrackCodeGridOptions.dataBound = function () {
        preventAction = false;
        commonLssService.CheckGrid('LSS Track Code Grid Export', 'TrackCodeGrid');
    };
    $scope.TrackCodeGridOptions.sort = function (e) {
        if (e.sort.field === "TrackCode") {
            e.preventDefault();
            $scope.orderby = $scope.orderby == 'asc' ? 'desc' : 'asc';
            $scope.LoadTrackCodeGrid.read();
        }
    }

    // Delete a row
    function deleteItem(e){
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

                        var oTrackCode = dataItem.TrackCode;
                        $.ajax({
                            url: DeleteTrackCodeByCombinedAPI,
                            data: {
                                iEnvID: Env,
                                TrackCode: oTrackCode

                            },
                            async: false,
                            cache: false,
                            success: function (result) {

                                if (result != '') {
                                    showLssNotification('', $scope.Labels.DeleteValidationMessage, 'danger');
                                    //bootbox.alert({ message: $scope.Labels.DeleteValidationMessage, title: $scope.Labels.LabelAlert });
                                }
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

    function editItem(e) {

        if (e)
            e.preventDefault();
        $scope.AddPanelDirty = !($scope.AddPanelDirty);
        //$scope.PageCnt = $scope.PageCnt + 1;
        $scope.EditRow = this.dataItem($(e.currentTarget).closest("tr"));

        var showParent = true;
        if ($scope.EditRow.TrackCode == $scope.EditRow.ParentTrackCode)
            showParent = false;
        var objTrackCode = [];

        if (showParent) {
            objTrackCode =
            {
                Action: 'Edit',
                AddTrackCode: $scope.EditRow.TrackCode,
                AddParentTrackCodeDesc: $scope.EditRow.ParentTrackCodeDesc,
                AddTrackCodeDesc: $scope.EditRow.ChildTrackCodeDesc,
                AddStatus: $scope.EditRow.Status.substring(0, 1),
                ShowParentTrackCode: showParent
            }
        }
        else {
            objTrackCode =
            {
                Action: 'Edit',
                AddTrackCode: $scope.EditRow.TrackCode,
                AddParentTrackCodeDesc: $scope.EditRow.ParentTrackCodeDesc,
                AddTrackCodeDesc: $scope.EditRow.TrackCodeDesc,
                AddStatus: $scope.EditRow.Status.substring(0, 1),
                ShowParentTrackCode: showParent
            }
        }


        commonLssService.LetterPanelId = 'TrackCodeAdd';
        commonLssService.setLetterFormatState({ obj: objTrackCode });

        $scope.TrackCodeMaint('Track Code Add');
    }


    $scope.TrackCodeMaintenanceScreen = [{ key: "Track Code Add", Value: "Track Code Add" } ]

    $scope.routes = {
        'TrackCodeAdd': 'Views/Admin/TrackCodeMaintenance/TrackCodeMaintenanceAdd.htm',
    }

    $scope.TrackCodeMaint = function (Name) {
        $scope.Name = Name;
        $scope.currentScreen = Name.replace(/\s/g, "");
        checkSliderURLUpdate($scope.currentScreen);
        commonLssService.PanelId = $scope.currentScreen;
        $timeout(function () {
            $scope.navigateToContentTemplate();
        }, 200);
        $(".vwpanel").removeClass("slideOutLeft hidden").addClass("slideInLeft");
    }


    $scope.navigateToContentTemplate = function () {
        if (commonLssService.PanelId != undefined && commonLssService.PanelId != "" && $scope.updateTime != "" && $scope.updateTime != undefined && $scope.AddPanelDirty != undefined )
        return $scope.routes[commonLssService.PanelId] + '?updated=' + $scope.updateTime + '&PageStatus=' + $scope.AddPanelDirty;
    }

    function checkSliderURLUpdate(id) {
        if (!$scope.updateTime)
            $scope.updateTime = Date.now();
    }

    $(".vwpanel").find(".vwpanel-close").on("click", function () {
        $(".vwpanel").removeClass("slideInLeft").addClass("slideOutLeft");
        var grid = $("#TrackCodeGrid").data("kendoGrid");
        grid.dataSource.read();
    });

    // Add Track Code click
    $scope.AddTrackCode = function () {
        $scope.AddPanelDirty = !($scope.AddPanelDirty);
        // $scope.PageCnt = $scope.PageCnt + 1;
        var objTrackCode =
            {
                Action : 'Add',
                AddTrackCode: 'To be Determined',
                AddParentTrackCodeDesc: '',
                AddTrackCodeDesc: '',
                AddStatus: 'A',
                ShowParentTrackCode: false
            }

        commonLssService.LetterPanelId = 'TrackCodeAdd';
        commonLssService.setLetterFormatState({ obj: objTrackCode });
        $scope.TrackCodeMaint('Track Code Add');
        SetFocus('MatterName', 1000, 1);

    };

    // Search Track Code Click
    $scope.SearchHome = function () {
        $scope.TrackCodeGridOptions.dataSource.page(1);
        $scope.boolGridDisplay = true;
        var grid = $("#TrackCodeGrid").data("kendoGrid");
        grid.dataSource.read();
    }

    $scope.ReturnHome = function () {
        $(".vwpanel").removeClass("slideInLeft").addClass("slideOutLeft");
    };

    // Refresh the grid on Addition/ deletion of any record
    $scope.RefreshGrid = function () {
        var grid = $("#TrackCodeGrid").data("kendoGrid");
        grid.dataSource.read();
    }
    $scope.adjustGridWidth = function () {
        var grid = $("#TrackCodeGrid").data("kendoGrid");

        if (grid.options.scrollable) {
            grid.thead.closest("table").css({ "min-width": '100%' });
        }
        grid.tbody.closest("table").css({ "min-width": '100%' });
    };
    $scope.closeFilter = function () {
        $("#wrapper").addClass("toggled");
        $scope.adjustGridWidth();
    }

    $scope.toggleFilter = function () {
        $("#wrapper").toggleClass("toggled");
        $scope.adjustGridWidth();
    }

}]);