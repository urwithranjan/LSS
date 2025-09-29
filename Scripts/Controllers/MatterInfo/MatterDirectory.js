lssMvcApp.controllerProvider.register("MatterDirectoryCtrl", ['$scope', '$controller', '$timeout', '$parse', 'commonLssService', function ($scope, $controller, $timeout, $parse, commonLssService) {  //['$scope', function ($scope) {
    updateTokens();

    commonLssService.setTitle("Matter Directory");

    var searchDirScope = $scope.$new();
    $controller('SearchDirCtrl', {
        $scope: searchDirScope
    });

    // Get localization display values
    //$scope.Labels = GetScreenLocalizationLabels("MatterDirectory");
    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.MatterInfoLabels = GetScreenLocalizationLabels("MatterInformation");

    //Variables
    $scope.showGrid = true;
    $scope.DisableAddButton = true;
    var envId = localStorageService.get("userProfileData").EnvId;
    var matterId = localStorageService.get("MatterId");

    //Load Category dropdown
    $scope.MDCategorySource = {
        type: "json",
        transport: {
            read: function (options) {
                $.ajax({
                    url: getMatterDirectoryCategoryAPI,
                    data: {
                        iEnvId: envId
                    },
                    dataType: "json",
                    success: function (result) {
                        options.success(result);
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    };

    //Grid DataSource

    $scope.MDGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Matter Directory Grid Export', 'MatterDirectoryGrid'));

    $scope.MDGridOptions.dataSource = {
        type: "json",
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };
                }
            },
            read: function (options) {
                $.ajax({
                    url: getMatterDirectoryDataAPI,
                    data: {
                        iEnvId: envId,
                        iMatterId: matterId
                    },
                    dataType: "json",
                    success: function (result) {
                        if (result !== null)
                            options.success(result);
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        },
        batch: true,
        pageSize: $scope.MDGridOptions.pageable.pageSize,
        schema: {
            model: {
                id: "EmployeeId",
                fields: {
                    EmployeeId: { nullable: true, hidden: true },
                    CategoryCode: { nullable: true, hidden: true },
                    CategoryDescription: { nullable: true },
                    EmployeeName: { nullable: true },
                    Company: { nullable: true },
                    Address: { nullable: true },
                    Communications: { nullable: true }
                }
            }
        }
    };


    $scope.MDGridOptions.columns = [{
        command:
        {
            name: "UnAssign",
            text: "",
            iconClass: "mdi mdi-account-minus mdicolor2",
            click: function (e) {
                e.preventDefault();
                console.log("UnAssign()");
                var rowToDelete = $(e.target).closest("tr");
                var directoryAddressId = $("#MatterDirectoryGrid").data("kendoGrid").dataItem(rowToDelete).EmployeeId;

                bootbox.dialog({
                    message: $scope.Labels.ConfirmMsg,
                    title: $scope.Labels.AppTitle,
                    buttons: {
                        Yes: {
                            label: "Yes",
                            callback: function () {
                                $scope.deleteMatterDirectoryContact(directoryAddressId);
                            }
                        },
                        No: {
                            label: "No"
                        }
                    }
                });
            }
        }, width: 100
    }, { field: "EmployeeId", hidden: true },
       { field: "CategoryCode", hidden: true },
       { field: "CategoryDescription", title: $scope.Labels.grdColCatSubCategory, minScreenWidth: mobileWidth },
       { field: "EmployeeName", title: $scope.Labels.grdColName },
       { field: "Company", title: $scope.Labels.grdColCompany },
       { field: "Address", title: $scope.Labels.grdColAddress, minScreenWidth: mobileWidth },
       { field: "Communications", title: $scope.Labels.grdColCommunications }]

    $scope.MDGridOptions.autoBind = true;

    $scope.CategoryOnChange = function () {
        var categoryCode = $('#MatterCategory').data("kendoComboBox").value();
        if (categoryCode !== '') {
            $scope.DisableAddButton = false;
            $scope.CatCode = categoryCode;
        }
        else
            $scope.DisableAddButton = true;
    }

    $scope.DirectorySearchData = function (catCode) {
        $scope.directoryCategoryCode = catCode;

        $("#directoryWindow").html("");
        $scope.directoryWindow.unbind("activate");
        $scope.directoryWindow.refresh();

        $scope.directoryWindow.unbind("activate");
        $scope.directoryWindow.refresh({
            url: "Views/Common/SearchDirectory/SearchDirectoryTemplate.htm"
        });

        $scope.directoryWindow.title($scope.MatterInfoLabels.DirectorySearchScreenTitle);
        $scope.directoryWindow.bind("activate", $scope.OpenDirectorySearch);
        $("body").addClass("no-scroll");
        $scope.directoryWindow.open().center();
    }

    $scope.OpenDirectorySearch = function () {
        searchDirScope = $scope.$new();
        $controller('SearchDirCtrl', {
            $scope: searchDirScope
        });

        searchDirScope.$on('employee-assigned', function (event, employeeObj) {
            console.log('searchDirScope.$on event');
            $scope.assignedAddContact = employeeObj.assignedRowData;
            $scope.insertMatterDirectoryContact();
            $("body").removeClass("no-scroll");
            $scope.directoryWindow.close();
        });

        searchDirScope.Open(true, $scope.directoryCategoryCode !== '');

        $scope.directoryWindow.unbind('close');
        $scope.directoryWindow.bind('close', function () {
            $("body").removeClass("no-scroll");
        });
    }

    $scope.MatterDirGrid = $('#MatterDirectoryGrid').data("kendoGrid");
    if ($scope.MatterDirGrid !== undefined) {
        $scope.MatterDirGrid.setOptions($scope.MDGridOptions);
    }

    $scope.CloseMatterDirectory = function () {
        $(".vwpanel").find(".vwpanel-close").trigger("click");
    }

    $scope.insertMatterDirectoryContact = function () {
        $.ajax({
            url: insertMatterDirectoryContactAPI,
            data: {
                iEnvId: envId,
                iMatterId: matterId,
                iDirectoryAddressId: $scope.assignedAddContact.EmployeeId
            },
            dataType: "json",
            success: function (result) {
                $("#MatterDirectoryGrid").data("kendoGrid").dataSource.read();
            },
            error: function (result) {

            }
        });
    }

    $scope.deleteMatterDirectoryContact = function (directoryAddressId) {
        $.ajax({
            url: deleteMatterDirectoryContactAPI,
            data: {
                iEnvId: envId,
                iMatterId: matterId,
                iDirectoryAddressId: directoryAddressId
            },
            dataType: "json",
            success: function (result) {
                $("#MatterDirectoryGrid").data("kendoGrid").dataSource.read();
            },
            error: function (result) {

            }
        });
    }
}]);